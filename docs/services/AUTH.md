# Auth Service

> **Status: PARTIAL REFACTOR IN PROGRESS.** Базовая gRPC-инфраструктура работает, но недавний рефакторинг (расширение моделей, переход на GraphQL в api-gateway) **НЕ завершён**. Список моделей и методов в процессе миграции. Нужен полный аудит и доделка.

## Description

Микросервис аутентификации и управления организациями. Должен предоставлять полный auth flow (sign up, sign in, OAuth callback, password reset), управление организациями (multi-tenancy), членством и ролями с permissions. Использует **Gel** с **`ext::auth`** extension для identity.

## Текущее состояние

### Что реализовано ✅

- **gRPC `getCurrentAccount`** — единственный работающий endpoint на стороне `auth-service`
- **Gel с `ext::auth`** — identity storage, JWT issuance
- **Redis cache** для токенов
- **gRPC client в api-gateway** — `auth-service` подключён как gRPC клиент (через `@kvads/common-module`'s `AUTH_SERVICE_CLIENT_OPTIONS`)

### Что в процессе (частично реализовано) ⚠️

В `apps/backend/api-gateway/src/auth/` определены GraphQL модели для расширенного auth:

| Файл | Содержимое | Статус |
|------|------------|--------|
| `models/organization.model.ts` | `OrganizationModel`, `MemberInfo` | Определены, **НЕ экспортируются** из `models/index.ts` → не в GraphQL схеме |
| `models/member.model.ts` | `MemberInfo` | То же |
| `models/customrole.model.ts` | `CustomRoleModel` | То же |
| `models/invitation.model.ts` | `InvitationModel` | То же |
| `models/callback.model.ts` | `CallbackInput`, `CallbackOutput` | Определены, но не экспортируются |
| `models/signin.model.ts` | `SignInInput`, `SignInOutput` | Экспортируется, используется в resolver |
| `models/signup.model.ts` | `SignUpInput`, `SignUpOutput` | Экспортируется, используется в resolver |
| `auth.resolver.ts` | `signUp`, `signIn` (misnamed как signUp), `callback` mutations | Вызывают `authService.signIn()` → **gRPC-метода на auth-service НЕТ** |
| `auth.service.ts` | gRPC клиент к auth-service, PKCE helpers, JWT signing | Вызовы `authGRPCService.signIn()` упадут, потому что auth-service это не поддерживает |
| `guards/jwt.guard.ts` | JWT guard | Определён, но не используется в api-gateway |
| `guards/gql.guard.ts` | GraphQL guard | То же |

**Критический блокер:** `api-gateway` пытается вызвать `auth-service` gRPC-методы (`signIn`, `signUp`, `callback`, etc.), но **`auth-service` их не реализует** — есть только `getCurrentAccount`. Это значит, что GraphQL auth endpoints в api-gateway сейчас **не работают** (запросы упадут с gRPC error).

### Что deprecated 🚧

- **`apps/backend/api-gateway/src/old-auth/`** — старая REST-based auth (с `@nestjs/passport`, strategies, controllers, REST endpoints). Перенесена в `old-auth/` директорию, НЕ удалена. **TODO:** удалить после полной миграции.

## Technology Stack

- **Framework:** NestJS
- **Database:** Gel (ext::auth extension)
- **Transport:** gRPC (localhost:4001)
- **Cache:** Redis (token caching, session management)
- **Auth Library:** `@nestjs/passport` (в old-auth) / прямое использование `ext::auth` (в новой части)

## API (gRPC)

### AuthService (текущий)

| Endpoint | Description | Status |
|----------|-------------|--------|
| `getCurrentAccount` | Получить текущий аккаунт по auth token | ✅ Работает |
| `signIn` | Sign in (email + password) | ❌ Не реализован на auth-service (api-gateway пытается вызвать) |
| `signUp` | Sign up + email verification | ❌ Не реализован на auth-service |
| `callback` | OAuth/PKCE callback | ❌ Не реализован на auth-service |
| `signOut` | Sign out (revoke token) | ❌ Не реализован |
| `resetPassword` | Reset password flow | ❌ Не реализован |

**getCurrentAccount (детали):**
- **Request:** `{ authToken: string }`
- **Response:** `{ account: { id: string, email: string } }` или `{ error: { code, message } }`
- **Error codes:**
  - `0` INVALID_AUTH_TOKEN
  - `-1` UNRECOGNIZED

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

### Планируемая (расширенная, для завершения рефакторинга)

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

## Flow (текущий)

1. Client sends `{ authToken }` через gRPC
2. Sets global: `ext::auth::client_token = authToken`
3. Select Account by `ClientTokenIdentity`
4. If not found → `createAccount()`
5. Returns `{ account, email }`

## Flow (планируемый, для sign in/up/callback)

### Sign Up

1. Client → GraphQL: `signUp(email, password, provider)`
2. api-gateway → gRPC `auth-service.signUp(...)` — **НЕ РЕАЛИЗОВАНО**
3. auth-service: create ext::auth::EmailPasswordFactor, send verification email
4. Returns `{ verifier }` (PKCE flow)

### Sign In

1. Client → GraphQL: `signIn(email, password, verifier)`
2. api-gateway → gRPC `auth-service.signIn(...)` — **НЕ РЕАЛИЗОВАНО**
3. auth-service: validate password via ext::auth
4. Returns `{ authToken }`
5. api-gateway: set HTTP-only cookie

### Callback (OAuth providers, например Telegram)

1. Client → GraphQL: `callback(provider, code, code_verifier)`
2. api-gateway → gRPC `auth-service.callback(...)` — **НЕ РЕАЛИЗОВАНО**
3. auth-service: validate OAuth code, create/link Account
4. Returns `{ authToken }`

## Build & Run

- **Build:** `pnpm --filter @kvads/auth-service build`
- **Output:** `dist/main.js` (flat)
- **Start:** `node dist/main`
- **gRPC Port:** 4001

## Architecture Patterns

1. **Gel ext::auth extension** для identity management
2. **Auto-generated EdgeQL queries** через `@gel/generate interfaces`
3. **Redis caching** для токенов
4. **Flat dist** (см. `docs/services/SERVICES.md`)
5. **gRPC client in api-gateway** для проксирования запросов
6. **PKCE (Proof Key for Code Exchange)** для OAuth flows (планируется)

## TODO (для завершения рефакторинга)

### Критический блокер (НЕ РАБОТАЕТ сейчас)

- [ ] **Реализовать gRPC-методы `signIn`, `signUp`, `callback`, `signOut` в auth-service** — сейчас api-gateway вызывает несуществующие методы
- [ ] **Подключить Organization/Member/CustomRole/Invitation модели в GraphQL schema** (добавить export в `models/index.ts`)
- [ ] **Реализовать GraphQL resolvers для этих моделей** (сейчас только SignIn/SignUp/Callback)

### Средний приоритет

- [ ] **Доделать прото-файл `auth.proto`** с новыми RPC: `signIn`, `signUp`, `callback`, `signOut`, `createOrganization`, `inviteToOrganization`, `acceptInvitation`, `assignRole`, `listMembers`, etc.
- [ ] **Регенерировать** `@proto/auth/auth.pb.ts` и `auth-service/src/auth/auth.interfaces.ts`
- [ ] **Доделать `JwtService`** в api-gateway (guards пока не подключены)
- [ ] **Интегрировать Permissions enum в Gel схему** (нужно для CustomRole.permissions)

### Низкий приоритет (cleanup)

- [ ] **Удалить `apps/backend/api-gateway/src/old-auth/`** после полной миграции
- [ ] **Заполнить `app.interfaces.ts` в auth-service** — сейчас 918 строк, но `Account` только
- [ ] **Добавить e2e тесты** для auth flow

## Roadmap (Auth как законченный сервис)

| Когда | Что |
|-------|-----|
| Сейчас | Только `getCurrentAccount` (auth-service) + попытки signIn через api-gateway (падают) |
| Скоро | Реализовать signIn/signUp/callback/signOut в auth-service gRPC |
| Позже | Organizations, Members, CustomRoles, Invitations (полная схема + GraphQL) |
| Ещё позже | Multi-factor auth (TOTP), OAuth providers (Telegram, Google) |
| Финал | Удалить old-auth, полная очистка deprecated кода |

## Связь с billing

`auth-service` и `billing-service` общаются только по `organization: uuid`. Auth не знает про деньги, billing не знает про identity. Подробнее: `docs/services/BILLING.md` → "Отношения с другими сервисами".
