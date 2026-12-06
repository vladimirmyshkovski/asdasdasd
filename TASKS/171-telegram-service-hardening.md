# Task #171: Telegram-service EdgeQL count + Bull job ids

**Status**: Done
**Branch**: `feat/171-telegram-service-hardening` (merged, PR #213, squash `4dbe1e908`)
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §9/§19

---

## Description

- Bot count used `list.length` and the list query did an N+1 `getTelegramBotById` for names
  because the generated query was stale.
- Bull `telegram:auth` jobs had no deterministic `jobId`, so retries could enqueue duplicate
  MTProto send/verify jobs.

## Changes

- New `getTelegramBotsCountByAccount.edgeql`; regenerated telegram-service EdgeQL
  (queries + interfaces, committed).
- Bot provider returns list rows directly (name included) and adds count query; controller
  uses it instead of list length.
- `authJobId(kind, appId, code?)`: `sendCode:{appId}`, `verifyCode:{appId}:{code}`.
  Producers set `jobId` + `removeOnComplete: true` (legitimate retry after completion still
  works; queued/active duplicates are dropped).
- Unit tests: count delegation, job-id format (31 tests total).

## Acceptance

- `pnpm --filter @kvads/telegram-service test` → 8 suites / 31 tests.
- Build + lint clean.
- CI e2e green (bot count uses the new EdgeQL query).

## Deferred

- gRPC health check (`grpc.health.v1.Health`) needs a health.proto + runtime-image copy;
  separate infra PR.

## Done (2026-12-07)

- Merged via PR #213 (squash `4dbe1e908`); e2e green.
- telegram-service readiness 72 → 74 (§9/§19).
