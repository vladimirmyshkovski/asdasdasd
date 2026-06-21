# Task #76: Починить snake_case в auth-service EdgeQL

**Status**: Backlog
**Branch**: `76-fix-auth-service-edgeql-snake-case`

---

## Description

В `apps/backend/auth-service/dbqueries/**/*.edgeql` все параметры запросов написаны в snake_case (`$organization_id`, `$account_id`, `$key_hash`, `$key_prefix`, `$org_id`, `$role_id`, `$member_id`, `$team_id`, `$team_slug`, `$team_name`, `$is_public`, `$creator_member_id`, `$auth_token`, `$expires_at`). Это нарушает конвенцию, задокументированную в `docs/AGENT_IMPLEMENTATION_GUIDE.md` (Layer 1 и Layer 2) — все параметры EdgeQL должны быть в camelCase.

**Корень проблемы:** конвенция была задокументирована в docs-cleanup-expansion (этот PR). До этого правила не существовало, и LLM сгенерировала auth-service с snake_case. Теперь TypeScript-код вынужден использовать snake_case, чтобы соответствовать сигнатурам EdgeQL-функций.

Сравнение с эталоном:
- ✅ cms-service: `$channel`, `$content`, `$limit`, `$name`, `$url`, `$version` (camelCase)
- ❌ auth-service: `$organization_id`, `$account_id`, `$key_hash` (snake_case)

После выполнения этой задачи `@typescript-eslint/naming-convention` будет работать в auth-service без ошибок.

## Draft Plan

1. **Pre-flight:** `git status --porcelain` — clean tree. Создать ветку `feature/76-fix-auth-service-edgeql-snake-case` от develop. `pnpm install`.
2. **Переименование параметров в `.edgeql` файлах** (~25 файлов в `apps/backend/auth-service/dbqueries/`):
   - `$organization_id` → `$organizationId`
   - `$account_id` → `$accountId`
   - `$key_hash` → `$keyHash`
   - `$key_prefix` → `$keyPrefix`
   - `$org_id` → `$orgId`
   - `$role_id` → `$roleId`
   - `$member_id` → `$memberId`
   - `$team_id` → `$teamId`
   - `$team_slug` → `$teamSlug`
   - `$team_name` → `$teamName`
   - `$is_public` → `$isPublic`
   - `$creator_member_id` → `$creatorMemberId`
   - `$auth_token` → `$authToken` (где используется как параметр; `'ext::auth::client_token'` — НЕ трогать, это системный global)
   - `$expires_at` → `$expiresAt`
3. **`pnpm --filter auth-service generate:edgeql`** — регенерация TypeScript-биндингов из `.edgeql`.
4. **Обновление TypeScript call-sites** во всех файлах, где вызываются EdgeQL-функции:
   - `apps/backend/auth-service/src/**/*.provider.ts` (db.provider, organization.provider, и т.д.)
   - `apps/backend/auth-service/src/**/*.service.ts` (member.service, apikey.service, и т.д.)
   - Заменить `account_id: ...` → `accountId: ...` в объектных литералах.
5. **Специальные случаи:**
   - `with orgId := <uuid>$id` (в `getOrganizationById.edgeql`) — переменная уже camelCase, проверить, что param остаётся `$id`.
   - `with newName := <str>$name` (в `updateOrganizationById.edgeql`) — аналогично.
   - `'ext::auth::client_token'` — НЕ параметр, это global. НЕ переименовывать.
   - Computed properties `organization_id := .organization.id` (в `validateApiKey.edgeql`) — это alias для SELECT, должен стать `organizationId := .organization.id`.
6. **`pnpm --filter auth-service lint`** — должно быть 0 errors.
7. **`pnpm --filter auth-service build:sequential`** — должно пройти.
8. **EdgeDB миграция:** если в `auth.esdl` есть поля в snake_case (что маловероятно, но возможно) — нужна миграция `gel migration create`. Сейчас не предполагается — проблема только в EdgeQL-параметрах.
9. **Коммит:** `chore(auth-service): #76 rename EdgeQL params from snake_case to camelCase` (single commit, push).
10. **PR → develop.** CI должен пройти.

## Notes

- **Не трогать** `'ext::auth::client_token'` (global, не параметр) и `ext::auth::ClientTokenIdentity` (тип).
- **Не трогать** `$accepted` и `$permissions` — они однострочные, без snake_case.
- В `with`-выражениях локальные переменные (`orgId`, `newName`, `accountId`) уже в camelCase — это нормально, не трогать.
- EdgeQL keywords (`uuid`, `str`, `datetime`, `optional`, etc.) — не трогать.
- Naming convention после этого фикса будет работать во всём auth-service. Если в `auth.esdl` есть поля в snake_case — отдельная задача (требует миграции).
