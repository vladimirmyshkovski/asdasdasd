# Task #155: Telegram-service audit gap closure (DTO/Args `organizationId` mismatch)

**Status**: ✅ Done
**Branch**: `feature/155-telegram-audit-closure` (merged)
**Merged**: PR #186 → `develop` `dabad87ca` (squash, 2026-12-05)
**Predecessors**: Task #103 (telegram readiness audit), PR #13 (account→organizationId rename), PR #185 (Edgeql queries regen)
**Blocks**: Task #2.1 (T2.1 — own-method e2e tests for 25 telegram endpoints)

---

## Description

After PR #13 (`feat(17.2): rename account → organizationId in telegram + payment services`), the
generated EdgeQL query Args (`edgeql/queries.d.ts`) enforce `organizationId: string` as a
**required** property on every DTO that implements them. However, the DTO classes in
`apps/backend/telegram-service/src/{app,auth,bot,channel,post}/{dto,provider,service}/*.ts` were NOT
all updated in the same commit. They either (a) declare `organizationId?: string` (optional, won't
satisfy required base type) or (b) don't declare the field at all.

Result: `pnpm --filter @kvads/telegram-service build` fails with ~42 real TS errors across 25+ files.
`telegram-service` container does not compile → cannot be added to the e2e test stack →
own-method e2e tests (T2.1) cannot run.

The audit gap is documented in `docs/audits/telegram-multitenancy-audit-2026-08-29.md` (Phase 5
notes — last remaining drift).

## Draft Plan

This task is multi-day. Reasonable sub-PRs (each must keep e2e 140/5/0 baseline):

### PR-1: `feat(telegram-dto): add organizationId to DTO Input classes`
- Add `organizationId: string` to:
  - `src/app/dto/{getTelegramAppById,updateTelegramAppActiveById,updateTelegramAppPasswordById,updateTelegramAppPhoneCodeHashById,updateTelegramAppSessionById}.dto.ts`
  - `src/bot/dto/getTelegramBotById.dto.ts`
  - `src/channel/dto/channelDto/dbChannelDto/{getTelegramChannelById,getTelegramChannelInfoByChannelId,getTelegramChannelsByAppId}.dto.ts`
  - `src/channel/dto/channelDto/getExistingChannels.dto.ts`
  - `src/post/dto/{createPost,getTelegramPostsCountByChannelId}.dto.ts`
- Change `organizationId?: string` → `organizationId: string` where currently optional.
- Fix `OutputDto` types that use `string | null` but base class requires `string`.
- Scope: ~14 files.

### PR-2: `feat(telegram-service): pass organizationId through call sites`
- Update all callers to pass `organizationId` where EdgeQL Args require it:
  - `src/app/app.controller.ts:57`, `src/app/app.service.ts:193`, `src/app/provider/db.provider.ts` (4 methods)
  - `src/bot/providers/db.provider.ts`
  - `src/channel/provider/db.provider.ts` (4 methods)
  - `src/channel/service/base.service.ts:20`, `channel.service.ts:266, 570, 691`
  - `src/post/post.service.ts` (5 methods), `src/post/provider/db.provider.ts:81`
- Pattern: read `organizationId` from request (already there) → spread into EdgeQL call → fix return type coercion.
- Scope: ~10 files.

### PR-3: `feat(telegram-service): build @kvads/proxy-client-module dist`
- Side blocker discovered during PR-2 analysis: `@kvads/proxy-client-module` is referenced but
  its `dist/` is not built (and not in the published package). Two-line fix: add a `build` script
  to its `package.json` and document `pnpm --filter @kvads/proxy-client-module build` as a
  prebuild step for telegram-service.
- Scope: 1-2 files.

### PR-4: `chore(infra): add telegram-service to e2e test stack`
- Add telegram-service to `infra/test/docker-compose.yml` (currently absent — root cause of
  T2.1 ECONNREFUSED on :4003).
- Add `init-edgedb.sh` step to create `telegram` gel database alongside auth/cms.
- Mount telegram-service `src/` into container (libs/ already :rw per PR #185).
- Scope: 2 files.

### PR-5: `test(telegram): 25 own-method e2e tests (T2.1 closure)`
- Per-method supertest or GQL coverage for: createApp, getApp, deleteApp, listByAccount, count,
  + equivalent for channel and post domains (bot domain out of scope — still proxy-only).
- 25 tests, mirror Playwright pattern from `tests/e2e/`.
- Scope: 1 new file.

## Why this is multi-day

Each call site must be manually reviewed:
- Where does `organizationId` come from? (request param? user context? hardcoded constant?)
- Does the calling code already filter by organizationId? (If yes, just pass through. If no, **add filter** — security issue.)
- Are there 2 callers (gRPC entry point + internal Cron)? Both must pass organizationId consistently.

The "Pass organizationId" step is not search-replace — each call needs context.

## Notes

- **Discovered**: 2026-09-08 (session C attempt — attempt C was reverted after confirming scope).
- **Workaround during blocked period**: T2.1 deferred; own methods not tested.
- **Related**: PR #13 (account → organizationId rename) introduced this drift; PR #185 (Edgeql
  account→organizationId migration) closed a sibling case for cms/auth but did not touch telegram.
- **Priority**: medium-low. T2.1 was already deferred before this session.
- **Estimate**: 2-4 days.

## Progress (2026-12-05)

- **Toolchain unblocked:** `typescript` → ^5.9.3 in auth/cms/billing/telegram-services and the
  9 shared modules. `@types/node` 26.4.0 (dependabot, 2026-09-01) uses `const` type parameters in
  `ffi.d.ts`, which TS 4.x cannot parse — every TS 4.x package failed `pnpm build` with the same
  50 errors. Module build scripts switched from `nest build` to `tsc` (pnpm 9 does not link
  `@nestjs/cli` transitive deps reliably).
- **PR-1/PR-2/PR-3 complete:** DTO `organizationId`, proto call sites, `@kvads/proxy-client-module`
  path mapping. The module is now built via `tsc` in `build:sequential` and the base Dockerfile,
  so telegram-service resolves its `dist/` in CI and e2e.
- **Call sites completed:** telegram-service internal flows (reads bootstrap by id, writes take org
  from the request/post), cms-service (channel lookup → `createPost`/`publishPost`/`updatePost`),
  api-gateway (admined channels, message history, update-post DTO).
- **Bootstrap policy:** `GetTelegramChannelById` and the internal post read accept optional
  `organizationId` (tenant filter applies when provided). Mutating RPCs remain org-scoped.
- **PR-4 complete:** telegram-service added to `infra/test/docker-compose.yml` (+ `telegram` DB
  migrations in `init-edgedb.sh`, `TELEGRAM_SERVICE_URL` for api, gRPC URL from env, health test).
  Fixed `z.coerce.boolean()` proxy-env bug that made `TELEGRAM_USE_PROXY=false` crash the service.
  `pnpm test:e2e:local:teardown` → **14 suites, 140 passed, 5 skipped, 0 failed** with telegram up.
- **Merged:** PR #186 → `develop` `dabad87ca` (squash, 2026-12-05). CI Lint/Build/Readiness,
  all six images and REST E2E passed; Task Lifecycle was admin-merged after explicit chat-confirm.
- **Follow-up:** PR-5 / T2.1 own-method e2e moved to `TASKS/158`.
- **Remaining:** none for #155.
