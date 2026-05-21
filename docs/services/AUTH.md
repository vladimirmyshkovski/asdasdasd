# Auth Service

## Description

Простейший NestJS gRPC микросервис для аутентификации. Единственный endpoint - `getCurrentAccount`. Использует **EdgeDB** с **ext::auth** extension.

## Technology Stack
- **Framework**: NestJS
- **Database**: EdgeDB (ext::auth extension)
- **Transport**: gRPC (localhost:4001)
- **Cache**: Redis

## API

**getCurrentAccount** - получить текущий аккаунт по auth token

Request: `{ authToken: string }`
Response: `{ account: id, email: string }` or `{ error: { code, message } }`

Error Codes:
- 0: INVALID_AUTH_TOKEN
- -1: UNRECOGNIZED

## Database Schema

```edgeql
type Account {
  required identity: ext::auth::Identity;
  email := assert_single((
    select ext::auth::EmailPasswordFactor { id, email }
    filter .identity.id = Account.identity.id
  )).email
}
```

## Flow

1. Client sends { authToken }
2. Sets global: ext::auth::client_token = authToken
3. Select Account by ClientTokenIdentity
4. If not found → createAccount()
5. Returns { account, email }

## Key Patterns
1. EdgeDB ext::auth extension для identity management
2. Auto-generated EdgeQL queries через @edgedb/generate
3. Redis caching
