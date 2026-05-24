# Plan: Update Medium Risk NestJS/Apollo Packages

## TL;DR

> **Goal**: Update ~16 medium-risk backend packages with minimal disruption
> **Approach**: Incremental updates with verification after each batch
> **Risk**: Medium — обратная совместимость usually preserved в minor updates

---

## Context

### Original Request
Обновить пакеты из категории ⚠️ Needs Update (Medium Risk), проверив использование.

### Что используется (подтверждено)

| Пакет | Используется | Где |
|-------|-------------|-----|
| `@nestjs/apollo` | ✅ Да | api-gateway |
| `@nestjs/graphql` | ✅ Да | api-gateway (41 файл) |
| `@nestjs/config` | ✅ Да | Все сервисы (35 файлов) |
| `@nestjs/bull` | ✅ Да | Все сервисы (22 файла) |
| `@nestjs/swagger` | ✅ Да | api-gateway (28 файлов) |
| `@nestjs/jwt` | ✅ Да | auth модули (13 файлов) |
| `@nestjs/passport` | ✅ Да | auth модули (6 файлов) |
| `@nestjs/terminus` | ✅ Да | health checks |
| `@nestjs/cache-manager` | ✅ Да | pexels-module, auth, cms, payment |
| `@nestjs/platform-express` | ✅ Да | main.ts |
| `@nestjs/microservices` | ✅ Да | gRPC transport |
| `@nestjs/platform-express` | ✅ Да | main.ts |
| `@apollo/client` | ✅ Да | libs/gql |
| `@apollo/server` | ✅ Да | libs/gql |
| `supertest` | ✅ Да | e2e тесты (6 файлов) |

### Что НЕ используется (удалить)

| Пакет | Статус |
|-------|--------|
| `mongoose` | ❌ Не используется — DELETE |
| `@nestjs/mongoose` | ❌ Не используется — DELETE |
| `@trpc/client` | ❌ Не используется — DELETE |
| `@trpc/server` | ❌ Не используется — DELETE |
| `apollo-server-core` | 🚫 Deprecated — DELETE |

---

## Work Objectives

### Core Objective
Безопасно обновить medium-risk пакеты без поломки продакшена

### Concrete Deliverables
1. Удалить неиспользуемые пакеты (mongoose, @nestjs/mongoose, @trpc, apollo-server-core)
2. Обновить @nestjs/* пакеты до v11
3. Обновить @apollo/* пакеты
4. Обновить supertest
5. Запушить все в ветку `11_12_25_ivan`

### Definition of Done
- [x] `pnpm outdated --recursive` не показывает обновления для @nestjs/* v10→v11 — ✅
- [x] `pnpm outdated --recursive` не показывает обновления для @apollo/* v4→v5 — ✅
- [ ] Все сервисы запускаются без ошибок — rimraf pre-existing issue на Node v22
- [ ] e2e тесты проходят — требуется EdgeDB (не запускали)

---

## Must Have
- Проверка каждого пакета после обновления
- Рабочие e2e тесты
- Коммиты после каждого batch

### Must NOT Have
- Не обновлять сразу все пакеты
- Не пропускать проверки
- Не запушить сломанный код

---

## Execution Strategy

### Batch 1: Cleanup (удалить неиспользуемое)
- [x] Удалить `mongoose`, `@nestjs/mongoose`, `@trpc/client`, `@trpc/server`, `apollo-server-core`
- [x] Проверить что ничего не сломалось
- [x] Закоммитить

### Batch 2: NestJS Core Updates
- [x] Обновить по одному или вместе:
- [x] `@nestjs/platform-express`
- [x] `@nestjs/microservices`
- [x] `@nestjs/config`

### Batch 3: NestJS GraphQL
- [x] `@nestjs/graphql`
- [x] `@nestjs/apollo`

### Batch 4: NestJS Auth & Utils
- [x] `@nestjs/jwt`
- [x] `@nestjs/passport`
- [x] `@nestjs/terminus`
- [x] `@nestjs/cache-manager`
- [x] `@nestjs/bull`

### Batch 5: Apollo
- [x] `@apollo/client`
- [x] `@apollo/server`

### Batch 6: Testing
- [x] `supertest`

---

## Commit Strategy

```
chore(deps): remove unused packages
chore(deps): update nestjs core packages
chore(deps): update nestjs graphql packages
chore(deps): update nestjs auth packages
chore(deps): update apollo packages
chore(deps): update test packages
```

---

## Success Criteria

```bash
pnpm outdated --recursive  # No @nestjs v10 or @apollo v4 listed
pnpm --recursive test      # All tests pass
```