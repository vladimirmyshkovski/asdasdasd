# Auth Service

## Description

Минимальный NestJS gRPC микросервис для аутентификации. Единственный endpoint — `getCurrentAccount`. Использует **Gel** с **ext::auth** extension для identity management.

> **Planned evolution:** в будущем сюда добавятся endpoints для полноценного auth flow (register, login, password reset), Organizations (компании, к которым принадлежит пользователь), Members (связь user ↔ org с ролями), Custom Roles + Permissions. Это потребует перехода с простого `ext::auth::Identity` на полноценную схему в Gel (см. `docs/DATABASE.md`).

## Technology Stack

- **Framework:** NestJS
- **Database:** Gel (ext::auth extension)
- **Transport:** gRPC (localhost:4001)
- **Cache:** Redis (token caching, session management)

## API (gRPC)

### AuthService

| Endpoint | Description |
|----------|-------------|
| `getCurrentAccount` | Получить текущий аккаунт по auth token |

**getCurrentAccount:**

- **Request:** `{ authToken: string }`
- **Response:** `{ account: { id: string, email: string } }` или `{ error: { code, message } }`
- **Error codes:**
  - `0` INVALID_AUTH_TOKEN
  - `-1` UNRECOGNIZED

## Database Schema (Gel)

```edgeql
type Account {
  required identity: ext::auth::Identity;
  email := assert_single((
    select ext::auth::EmailPasswordFactor { id, email }
    filter .identity.id = Account.identity.id
  )).email
}
```

> **Планируемая расширенная схема** (когда потребуется RBAC для Organization):

```edgeql
# Модуль auth в БД auth-service (планируется)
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

## Flow

1. Client sends `{ authToken }`
2. Sets global: `ext::auth::client_token = authToken`
3. Select Account by `ClientTokenIdentity`
4. If not found → `createAccount()`
5. Returns `{ account, email }`

## Build & Run

- **Build:** `nest build --config tsconfig.build.json`
- **Output:** `dist/main.js` (flat)
- **Start:** `node dist/main`
- **gRPC Port:** 4001

## Architecture Patterns

1. **Gel ext::auth extension** для identity management
2. **Auto-generated EdgeQL queries** через `@gel/generate`
3. **Redis caching** для токенов
4. **Flat dist** (см. `docs/services/SERVICES.md`)

## Dependencies

Исходящий gRPC:
- Не инициирует gRPC-вызовы к другим сервисам (только отвечает на входящие)

Входящий gRPC:
- Принимает вызовы от `api-gateway` (валидация токенов)
- Потенциально от `cms-service`, `telegram-service`, `payment-service` для авторизации действий

## Roadmap

| Когда | Что |
|-------|-----|
| Сейчас | Только `getCurrentAccount` |
| Скоро | `register`, `login`, `passwordReset`, `logout` |
| Позже | Organizations, Members, Custom Roles, Permissions |
| Ещё позже | Multi-factor auth, OAuth providers |
