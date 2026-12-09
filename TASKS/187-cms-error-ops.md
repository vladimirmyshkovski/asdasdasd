# Task #187: cms-service error contract and operations (T1-CMS-4)

**Status**: In progress (2026-12-09)
**Branch**: `feature/187-cms-error-ops`
**Source**: T1-CMS-4 in
[`docs/audits/cms-service-honest-audit-2026-12-09.md`](../docs/audits/cms-service-honest-audit-2026-12-09.md)

---

## Problem

Failures are hidden from callers and operators:

1. `main.ts` catches a failed `listen()` with `console.error` and keeps the
   process alive, so an orchestrator sees a running container that serves
   nothing.
2. Handlers that throw plain `Error` (all order handlers, `createPlan`,
   `getPlans`, `getPlansByChannelIds`, `getContents`, `getPublicationStatus`)
   surface as gRPC `UNKNOWN` with the raw message.
3. The error helpers return `err.message` verbatim for non-domain errors, so
   EdgeQL/DB text reaches API clients.
4. `getContents` returns `[]` on database errors — a DB outage looks like
   "no data".
5. No `grpc.health.v1`, no shutdown hooks, no global RPC filter, hardcoded
   `0.0.0.0:4002` listen address (`CMS_SERVICE_*` env is ignored).

## Scope

1. **Boot fails loudly** — `bootstrap().catch()` logs and `process.exit(1)`;
   `enableShutdownHooks()` so k8s SIGTERM drains.
2. **Health** — `grpc.health.v1.Health/Check` (same contract as
   auth/telegram-service), proto shipped in the production image.
3. **Global RPC filter** — unexpected errors → `INTERNAL` with a generic
   `Internal error` message; raw message/stack logged. `RpcException` keeps
   its deliberate code (e.g. `PERMISSION_DENIED` from the org interceptor).
4. **No internal leaks** — content/plan/publication error helpers log the raw
   error and return `UNRECOGNIZED` + `Internal error`; only `CmsServiceError`
   domain messages reach the caller.
5. **No swallowed DB errors** — `getContents`, `getPlans`,
   `getPlansByChannelId` rethrow instead of returning `[]`.
6. **Config** — `CMS_SERVICE_HOST/PORT` (legacy `MESSAGE_SERVICE_*`
   fallback, default `0.0.0.0:4002`), validated; an invalid port throws at
   boot instead of listening on `NaN`.

## Acceptance

- [x] `pnpm --filter @kvads/cms-service test` — 6 unit tests (config + filter)
- [x] `pnpm --filter @kvads/cms-service exec tsc --noEmit` — 0 errors
- [x] `pnpm lint` — 0 errors
- [x] `pnpm test:e2e:local:teardown` — 22/22 suites, 259 passed, 1 skipped
- [x] `apps/backend/api-gateway/test/cms/cms-health.e2e-spec.ts` — SERVING
  (health handler bypasses the tenant interceptor)

## Not in this task

- #188 data/tests/deps (`Content.raw` not persisted, list mapping, money
  precision).
- Correlation-id propagation (audit T2, §2) — separate concern.
- Wrapping every order handler in `try/catch` to return the proto `oneof
  error` instead of a gRPC status — T2-3 follow-up; the filter already
  guarantees a proper status and no leak.
