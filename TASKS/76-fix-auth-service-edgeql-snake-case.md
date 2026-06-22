# Task #76: Починить snake_case в auth-service EdgeQL

**Status**: In Progress
**Branch**: `76-fix-auth-service-edgeql-snake-case`

---

## Description

В `apps/backend/auth-service/dbqueries/**/*.edgeql` все параметры запросов написаны в snake_case (`$organization_id`, `$account_id`, `$key_hash`, `$key_prefix`, `$org_id`, `$role_id`, `$member_id`, `$team_id`, `$team_slug`, `$team_name`, `$is_public`, `$creator_member_id`, `$auth_token`, `$expires_at`). Это нарушает конвенцию, задокументированную в `docs/AGENT_IMPLEMENTATION_GUIDE.md` (Layer 1 и Layer 2) — все параметры EdgeQL должны быть в camelCase.

**Корень проблемы:** конвенция была задокументирована в docs-cleanup-expansion (этот PR). До этого правила не существовало, и LLM сгенерировала auth-service с snake_case. Теперь TypeScript-код вынужден использовать snake_case, чтобы соответствовать сигнатурам EdgeQL-функций.

Сравнение с эталоном:
- ✅ cms-service: `$channel`, `$content`, `$limit`, `$name`, `$url`, `$version` (camelCase)
- ❌ auth-service: `$organization_id`, `$account_id`, `$key_hash` (snake_case)

После выполнения этой задачи `@typescript-eslint/naming-convention` будет работать в auth-service без ошибок.

## Plan

См. `.omo/plans/76-fix-auth-service-edgeql-snake-case.md` (12 задач, 4 волны, 3 коммита).

### Wave 0: Proto
1. Rename 100 snake_case fields in 7 `.proto` files → camelCase
2. Regenerate libs/proto (`pnpm --filter @kvads/proto build`)
3. Sync auth-service committed `.pb.ts` copies

### Wave 1: Schema
4. Rename 7 snake_case properties in `auth.esdl` → camelCase
5. Generate + apply migration (`gel migration create && gel migrate`)

### Wave 2: EdgeQL
6. Rename 13 snake_case params in 29 `.edgeql` files
7. Rename 2 computed aliases in `validateApiKey.edgeql`
8. Regenerate EdgeQL types (`pnpm generate:edgeql`)

### Wave 3: TS cascade
9. Update 6 `db.provider.ts` files with new param names
10. Cascade rename through 6 `*.service.ts` files
11. Add `@typescript-eslint/naming-convention` rule to `auth-service/.eslintrc.js`
12. Run e2e tests, fix any breakages

### Guardrails
- Не трогать Gel built-ins (`datetime_current`, `datetime_of_statement`, `assert_single`)
- Не трогать `ext::auth::client_token`, `ext::auth::Identity`
- Не трогать EdgeQL keywords (insert, select, update, delete, with, filter)
- Не трогать локальные переменные уже в camelCase
- Не менять другие сервисы (cms, payment, telegram, billing)
- Не менять api-gateway код (только регенерированный interface)
- Не менять proto других сервисов

### Commits
3 atomic commits on `feature/76-fix-auth-service-edgeql-snake-case`:
1. `chore(proto+schema): #76 rename snake_case to camelCase in proto + auth.esdl + migration`
2. `chore(auth-service): #76 rename EdgeQL params from snake_case to camelCase`
3. `refactor(auth-service): #76 propagate camelCase to providers + services + add lint rule`

PR → develop. CI должен пройти.

## Notes

- **Не трогать** `'ext::auth::client_token'` (global, не параметр) и `ext::auth::ClientTokenIdentity` (тип).
- **Не трогать** `$accepted` и `$permissions` — они однострочные, без snake_case.
- В `with`-выражениях локальные переменные (`orgId`, `newName`, `accountId`) уже в camelCase — это нормально, не трогать.
- EdgeQL keywords (`uuid`, `str`, `datetime`, `optional`, etc.) — не трогать.
- Naming convention после этого фикса будет работать во всём auth-service. Если в `auth.esdl` есть поля в snake_case — отдельная задача (требует миграции).
