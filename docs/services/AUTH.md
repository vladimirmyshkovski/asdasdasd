# Auth Service

> **Status: STABLE (минимум) + Planned (расширение).** Базовая gRPC-инфраструктура работает. **Важное уточнение:** авторизация (signin/signup/callback) НЕ проходит через `auth-service` gRPC — она реализована в Astro frontend (`apps/frontend/app/`) через PKCE flow против встроенного UI **EdgeDB** (`ext::auth`). `auth-service` нужен только для:
> 1. Валидации JWT токенов для других gRPC-сервисов (`getCurrentAccount`)
> 2. В будущем — управление Organizations, Members, CustomRoles, Permissions (нужно для billing Guards)

## Description

gRPC микросервис для identity management и (в будущем) multi-tenancy. **НЕ реализует signin/signup/callback** — это делает EdgeDB через свой встроенный UI. Auth-service фокусируется на server-side части: валидация токенов, управление организациями, ролями, permissions.

## Auth flow — как это работает сейчас

```
[ User ] → [ Astro App: /auth/signin ] → [ EdgeDB ext::auth UI ]
                                              │ (логин форма, регистрация)
                                              ▼
                                  [ EdgeDB token endpoint ]
                                              │
                                              ▼
[ User ] ← Astro callback (sets auth_token cookie) ←
                                              │
                                              ▼
[ Other gRPC services ] → [ auth-service.getCurrentAccount ] → [ EdgeDB ext::auth ]
```

### Шаг 1: Инициация PKCE (Astro SSR)

`apps/frontend/app/src/pages/auth/signin/index.astro` (SSR страница):
1. Генерирует `verifier` (random 32 bytes) и `challenge = sha256(verifier)`
2. Сохраняет `verifier` в httpOnly cookie `edgedb-pkce-verifier`
3. Редиректит на `${EDGEDB_AUTH_BASE_URL}/ui/signin?challenge=<challenge>`

### Шаг 2: EdgeDB UI

EdgeDB встроенный UI рендерит форму логина/регистрации. Пользователь вводит credentials. EdgeDB отвечает **OAuth-style `code`** на callback URL.

### Шаг 3: Callback (Astro SSR)

`apps/frontend/app/src/pages/auth/callback/index.astro`:
1. Получает `code` из query string
2. Берёт `verifier` из cookie
3. Делает GET `${EDGEDB_AUTH_BASE_URL}/token?code=<code>&verifier=<verifier>`
4. EdgeDB возвращает `{ auth_token }`
5. Сохраняет `auth_token` в httpOnly cookie `edgedb-auth-token`
6. Редиректит на главную

### Шаг 4: Защита routes (Astro middleware)

`apps/frontend/app/src/middleware.ts`:
- Проверяет наличие cookie `edgedb-auth-token` для всех routes кроме `/auth/signin` и `/auth/callback`
- Если нет — генерирует новый PKCE и редиректит на EdgeDB UI

### Шаг 5: API Gateway / gRPC services

`auth-service` (gRPC, port 4001) предоставляет `getCurrentAccount(GetCurrentAccountRequest)` для:
- Валидации JWT токена (получает `Account` по `ClientTokenIdentity`)
- Используется `api-gateway` для проксирования gRPC вызовов от других сервисов
- Используется `cms-service`, `telegram-service`, `billing-service` (в будущем) для авторизации действий

## Что НЕ реализует auth-service (deprecated/wrong)

> **ВАЖНО:** эти endpoints **не нужны** в `auth-service` — они выполняются EdgeDB!

- ❌ `signIn` — EdgeDB auth UI + `/token` endpoint
- ❌ `signUp` — EdgeDB auth UI
- ❌ `callback` — Astro SSR обрабатывает
- ❌ `signOut` — просто очистить cookie + localStorage (не требует server-side)
- ❌ `resetPassword` — EdgeDB auth UI
- ❌ `getCurrentAccount` через GraphQL в api-gateway — astro использует EdgeDB UI

### Deprecated компоненты в коде (TODO: удалить)

В `apps/backend/api-gateway/src/auth/auth.resolver.ts`:
- `signUp` Mutation (на самом деле signIn, misnamed) — **deprecated**, шлёт к несуществующему gRPC методу
- `signIn` Mutation — **deprecated**
- `callback` Mutation — **deprecated**

В `apps/backend/api-gateway/src/auth/auth.service.ts`:
- `signIn` метод — **deprecated**, вызывает `auth-service.signIn()` которого нет
- `signUp` метод — **deprecated**
- `callback` метод — **deprecated**

В `apps/frontend/app/src/components/auth/login/login.form.ts`:
- Отправляет POST на `${BASE_API_URL}/auth/signin` — **deprecated**, этот endpoint не существует в api-gateway

В `apps/frontend/app/src/components/auth/login/LoginForm.astro`:
- HTML форма с email/password — **deprecated**, EdgeDB UI рендерит форму

**TODO:** удалить всё это после подтверждения что flow работает через EdgeDB UI.

## Что реализует auth-service (текущее)

### API (gRPC)

| Endpoint | Description | Status |
|----------|-------------|--------|
| `getCurrentAccount` | Получить текущий Account по auth_token | ✅ Работает |
| `updateAccount` | Обновить профиль текущего Account | ✅ Работает |
| `createOrganization` / `getOrganization` / `listOrganizations` / `updateOrganization` / `deleteOrganization` / `checkPermission` | Multi-tenancy | ✅ Работает |
| `createCustomRole` / `getCustomRole` / `listCustomRolesByOrgId` / `updateCustomRole` / `deleteCustomRole` | RBAC | ✅ Работает |
| `createInvitation` / `getInvitation` / `getInvitationByToken` / `listInvitationsByOrgId` / `acceptInvitation` / `revokeInvitation` | Onboarding | ✅ Работает |
| `createTeam` / `getTeam` / `listTeamsByOrgId` / `updateTeam` / `deleteTeam` | Team management | ✅ Работает |
| `createMember` / `getMember` / `listMembersByOrgId` / `updateMember` / `deleteMember` | Membership | ✅ Работает |

**getCurrentAccount (детали):**
- **Request:** `{ authToken: string }`
- **Response:** `{ account: { id: string, email: string } }` или `{ error: { code, message } }`
- **Error codes:**
  - `0` INVALID_AUTH_TOKEN
  - `-1` UNRECOGNIZED
- **Используется:** api-gateway для проксирования GraphQL/HTTP запросов → проверка JWT

## REST API (api-gateway)

REST-контроллеры для всех 6 auth submodules находятся в `apps/backend/api-gateway/src/auth/*/`. Все защищённые маршруты за `@UseGuards(JwtAuthGuard)` (JWT из cookie/Authorization header); публичные помечены `@Public()`.

### Account (`/auth/account`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/auth/account` | ✅ JWT | Получить текущий authenticated account |
| `PATCH` | `/auth/account` | ✅ JWT | Обновить name/avatarUrl текущего account |

### CustomRole (`/auth/customroles`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/customroles` | ✅ JWT | Создать кастомную роль в организации |
| `GET` | `/auth/customroles/:id` | 🌍 Public | Получить кастомную роль по id |
| `GET` | `/auth/customroles?organizationId=...` | ✅ JWT | Список ролей организации |
| `PATCH` | `/auth/customroles/:id` | ✅ JWT | Обновить name/permissions |
| `DELETE` | `/auth/customroles/:id` | ✅ JWT | Удалить роль |

### Invitation (`/auth/invitations`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/invitations` | ✅ JWT | Создать приглашение в организацию |
| `GET` | `/auth/invitations/:id` | 🌍 Public | Получить приглашение по id |
| `GET` | `/auth/invitations/by-token/:token` | 🌍 Public | Получить приглашение по токену (для accept flow) |
| `GET` | `/auth/invitations?organizationId=...` | ✅ JWT | Список приглашений организации |
| `POST` | `/auth/invitations/accept` | ✅ JWT | Принять приглашение (token в body) |
| `DELETE` | `/auth/invitations/:id` | ✅ JWT | Отозвать приглашение |

### Organization (`/auth/organizations`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/organizations` | ✅ JWT | Создать организацию (accountId из JWT) |
| `GET` | `/auth/organizations/:id` | ✅ JWT | Получить организацию по id |
| `GET` | `/auth/organizations?accountId=...` | ✅ JWT | Список организаций аккаунта |
| `PATCH` | `/auth/organizations/:id` | ✅ JWT | Обновить name/description |
| `DELETE` | `/auth/organizations/:id` | ✅ JWT | Удалить организацию |
| `GET` | `/auth/organizations/check-permission?accountId=...&organizationId=...&permission=...` | ✅ JWT | Проверить permission |

### Team (`/auth/teams`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/teams` | ✅ JWT | Создать team в организации |
| `GET` | `/auth/teams/:id` | 🌍 Public | Получить team по id |
| `GET` | `/auth/teams?organizationId=...` | ✅ JWT | Список teams организации |
| `PATCH` | `/auth/teams/:id` | ✅ JWT | Обновить name/slug/isPublic |
| `DELETE` | `/auth/teams/:id` | ✅ JWT | Удалить team |

### Member (`/auth/members`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/members` | ✅ JWT | Добавить account как member организации с role |
| `GET` | `/auth/members/:id` | 🌍 Public | Получить member по id |
| `GET` | `/auth/members?organizationId=...` | ✅ JWT | Список members организации |
| `PATCH` | `/auth/members/:id` | ✅ JWT | Обновить role |
| `DELETE` | `/auth/members/:id` | ✅ JWT | Удалить member |

### Error mapping convention

Каждый submodule имеет `*.helper.ts` который маппит proto `*ServiceErrorCode` в NestJS HTTP exceptions:
- `*_INVALID_ARGUMENT` / `INVALID_ARGUMENT` → 400 BadRequest
- `*_NOT_FOUND` / `*_ENTITY_NOT_FOUND` → 404 NotFound
- `*_FORBIDDEN` / `PERMISSION_DENIED` → 403 Forbidden
- `*_ALREADY_EXISTS` / `ALREADY_EXISTS` → 409 Conflict
- `INVITATION_EXPIRED*` → 410 Gone
- `*_INTERNAL` / `INTERNAL` → 500 InternalServerError
- `UNRECOGNIZED` → 502 BadGateway
- `INVALID_AUTH_TOKEN` → 400 BadRequest
- default → 400 BadRequest

## Last Updated
2026-06-12 — добавлен раздел REST API с 29 endpoints для всех 6 auth submodules

## Database Schema (Gel)

### Текущая (минимальная)

```edgeql
type Account {
  required identity: ext::auth::Identity;
  email := assert_single((
    select ext::auth::EmailPasswordFactor { id, email }
    filter .identity.id = Account.identity.id
  )).email
}
```

### Планируемая (расширенная, для Organizations + Permissions)

Нужна для:
- Multi-tenancy (billing привязан к Organization, не к user)
- Permissions в Guards (cms-service, telegram-service)
- Custom Roles (admin, manager, viewer)

```edgeql
# Модуль auth в БД auth-service
module default {
    scalar type Permission extending enum<
        OrgInvite, OrgRemoveMember, BillingView, BillingDeposit,
        CmsAppConnect, CmsPostCreate, TaskCreate
    >;

    type Account {
        required identity: ext::auth::Identity;
    }

    type Organization {
        required name: str;
        multi link custom_roles := .<organization[is CustomRole];
    }

    type CustomRole {
        required link organization: Organization;
        required name: str;
        required permissions: array<Permission>;
    }

    type Member {
        required link organization: Organization;
        required link account: Account;
        required link role: CustomRole;
        constraint exclusive on ((.organization, .account));
    }
}
```

## Technology Stack

- **Framework:** NestJS
- **Database:** Gel (ext::auth extension)
- **Transport:** gRPC (localhost:4001)
- **Cache:** Redis (token caching, session management)

## Build & Run

- **Build:** `pnpm --filter @kvads/auth-service build`
- **Output:** `dist/main.js` (flat)
- **Start:** `node dist/main`
- **gRPC Port:** 4001

## Architecture Patterns

1. **Gel ext::auth extension** для identity management
2. **PKCE flow** на стороне Astro (SSR pages) — не требует server-side endpoint
3. **EdgeDB встроенный UI** для login/register форм — не нужно рисовать свои
4. **JWT cookie-based auth** — `edgedb-auth-token` httpOnly cookie
5. **gRPC проксирование** через api-gateway для server-to-server auth checks
6. **Flat dist** (см. `docs/services/SERVICES.md`)

## TODO (для расширения)

### Высокий приоритет (для billing)

- [ ] **Расширить Gel схему** Organizations + Members + CustomRoles + Permissions
- [ ] **Реализовать gRPC методы** для Organizations (create, list, get, invite, accept, etc.)
- [ ] **Реализовать gRPC методы** для Members (list, get, assignRole, etc.)
- [ ] **Реализовать gRPC методы** для Permissions (checkPermission, getPermissions, etc.)
- [ ] **Обновить api-gateway auth.resolver.ts** для Organizations/Members/CustomRoles GraphQL типов
- [ ] **Подключить модели** в `api-gateway/src/auth/models/index.ts` (Organization, Member, CustomRole, Invitation уже определены)

### Низкий приоритет (cleanup)

- [ ] **Удалить deprecated** GraphQL resolvers `signUp`, `signIn`, `callback` в api-gateway (они вызывают несуществующие gRPC методы)
- [ ] **Удалить `login.form.ts`** в apps/frontend/app — отправляет на несуществующий endpoint
- [ ] **Удалить `LoginForm.astro`** — EdgeDB UI рендерит форму
- [ ] **Удалить `apps/backend/api-gateway/src/old-auth/`** — старая REST-based auth, не используется
- [ ] **Добавить e2e тесты** для auth flow через EdgeDB UI

## Roadmap

| Когда | Что |
|-------|-----|
| Сейчас | PKCE flow через EdgeDB UI + `getCurrentAccount` gRPC для server-side auth checks |
| Скоро | Расширить Gel схему + gRPC для Organizations + Permissions (нужно для billing Guards) |
| Позже | Удалить deprecated GraphQL resolvers + login.form.ts + LoginForm.astro + old-auth/ |
| Финал | Auth-service отвечает только за JWT validation + Organizations/Permissions. EdgeDB UI отвечает за UI |

## Связь с billing

`auth-service` и `billing-service` общаются по `organization: uuid`. Auth не знает про деньги, billing не знает про identity. **Блокер для billing:** Organizations (multi-tenancy) + Permissions (RBAC). Подробнее: `docs/services/BILLING.md` → "Dependencies от auth-service".

## Связь с Astro app (apps/frontend/app)

Auth flow живёт в Astro app (SSR pages), не в NestJS. Это намеренно — EdgeDB встроенный UI делает всю работу:
- `apps/frontend/app/src/pages/auth/signin/index.astro` — генерирует PKCE, редирект на EdgeDB
- `apps/frontend/app/src/pages/auth/callback/index.astro` — обменивает code на token
- `apps/frontend/app/src/pages/auth/signup/index.astro` — аналогично для signup
- `apps/frontend/app/src/middleware.ts` — защита routes через PKCE редирект
- `apps/frontend/app/src/pages/auth/profile.astro`, `settings.astro` — UI для пользователя

Auth UI рисуется **EdgeDB**, а не Astro. Astro только перенаправляет на EdgeDB UI.
