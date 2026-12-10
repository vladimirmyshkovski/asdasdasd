# Task #186: cms-service scheduling (T1-CMS-3)

**Status**: Done — merged in PR #230
**Branch**: `feature/186-cms-scheduling`
**Source**: T1-CMS-3 in
[`docs/audits/cms-service-honest-audit-2026-12-09.md`](../docs/audits/cms-service-honest-audit-2026-12-09.md)

---

## Problem

Scheduled publishing cannot be trusted:

1. `createPublication` computed the start delay from the millisecond components
   (`now.getMilliseconds() - date.getMilliseconds() + 30000`), so a publication
   scheduled for tomorrow published ~30 s after creation.
2. The same publication was scheduled twice — a `setTimeout` via
   `SchedulerRegistry` and a Bull delayed job — and both paths called publish.
3. `if (endDate) {}` was empty: a scheduled unpublish never happened.
4. The `setTimeout` lived in-process, so it vanished on restart; only the Bull
   copy survived.
5. Order reaction resenders were never restored on boot
   (`initResendersOnExistingtelegramAppIds` had the call commented out) and the
   interval name was the bare app id, so a second organization with the same app
   threw.

## Scope

1. **One scheduler** — Bull delayed jobs only. Delete `addPublicationTask` and
   the `SchedulerRegistry` timer path. Delayed Bull jobs survive a restart in
   Redis, so pending publications are restored by construction.
2. **Correct delay** — `max(0, target.getTime() - Date.now())` in a pure helper
   (`scheduleDelayMs`) with a unit test.
3. **Deterministic job ids** — `publish:{org}:{id}` / `unpublish:{org}:{id}`, so
   a duplicate schedule call cannot enqueue the same work twice.
4. **Unpublish on `endDate`** — enqueue the existing `unpublish` job type.
5. **Order resenders** — restore on `onApplicationBootstrap` from the
   non-expired emoji executions in the DB (not from the org-less telegram
   `getAllTelegramAppIds`), make `addResender` idempotent per
   `{org}:{appId}`, and stop the interval when the app has no active
   executions left.

## Acceptance

- [x] `pnpm --filter @kvads/cms-service test` — 4/4 scheduling tests
- [x] `pnpm --filter @kvads/cms-service exec tsc --noEmit` — 0 errors
- [x] `pnpm lint` — 0 errors
- [x] `pnpm test:e2e:local:teardown` — full suite green (base image rebuilt)

## Not in this task

- #187 error/ops (global RPC filter, health check, fail-fast config).
- #188 data/tests/deps (`Content.raw` not persisted, list mapping, money
  precision).
- Transactional status transition instead of the racy `postId` check —
  T2-2 remainder, tracked in the audit backlog.
