# cms-service Re-Audit — 2026-12-10

**Scope:** `apps/backend/cms-service/` (95 src files, 48 EdgeQL queries, 13 Gel
migrations, 4 proto domains) plus the `apps/backend/api-gateway/src/cms/` surface
that authorizes and calls it.

**Method:** checklist pass over
[`SERVICE_READINESS.gRPC.md`](../CHECKLISTS/SERVICE_READINESS.gRPC.md) (§1-15
api-gateway items with backend weights + §16-21 gRPC items), grep + targeted
reads, `tsc --noEmit`, `pnpm --filter @kvads/cms-service test` (12 suites / 49
tests) and `pnpm test:e2e:local:teardown` (22 suites / 261 passed / 1 skipped).

**Supersedes:** [`cms-service-honest-audit-2026-12-09.md`](cms-service-honest-audit-2026-12-09.md)
(46/100, 4 open T1). The `cms/` api-gateway domain
(88/100) is scored separately in
[`cms-honest-re-audit-2026-08-26.md`](cms-honest-re-audit-2026-08-26.md).

**Headline:** **86/100, 0 open T1 — production-ready (≥85).** The tenant
dimension landed on the data model and in every query, scheduling is Bull-only
and restart-safe, failures fail loudly and no longer leak EdgeQL text, and the
service now has unit tests, a health probe, fail-fast config and a real service
README.

---

## T1 — closed

| ID | Finding | Closed in | Evidence |
|---|---|---|---|
| **T1-CMS-1** | Cross-tenant read: no `organizationId` on Content/Plan/Publication; gateway reads without `@RequirePermission`. | #228 | `organizationId` + index on all three types (`dbschema/default.esdl:97,120,161,191,195,213`); 48/48 `dbqueries/**/*.edgeql` filter by it; every gateway cms read handler carries `@RequirePermission('CmsPostRead')` (`content.controller.ts:47,66`, all list/get routes in plan/publication/order and their resolvers); `test/cms/tenant-scoping.e2e-spec.ts` asserts two orgs see only their own rows. |
| **T1-CMS-2** | Cross-tenant write/publish/charge: foreign ids accepted; channel resolved without org; order debited the channel's org. | #228, #185 | `OrganizationContextInterceptor` rejects RPCs without `x-organization-id` metadata and overwrites the payload field; channel lookups pass `organizationId` (`publication.service.ts:305-310,469-474`); order flows use the same scoped publication/channel; tenant e2e covers foreign plan/content/channel ids. |
| **T1-CMS-3** | Scheduled publishing untrustworthy: ms-component delay, `setTimeout` + Bull double scheduling, empty `if (endDate)`, in-process timers lost on restart, resenders never started. | #230 | One scheduler: Bull delayed jobs with `scheduleDelayMs()` (`publication/scheduling.ts`), deterministic ids `publish\|unpublish:{org}:{id}`, `endDate` schedules unpublish (`publication.service.ts:113-121`); no `setTimeout`/`@Cron` left; delayed jobs live in Redis across restarts; `onApplicationBootstrap` restores order-resender intervals. |
| **T1-CMS-4** | Failures hidden / internals leaked: swallowed `listen()`, plain `Error` → UNKNOWN, `err.message` to clients, `getContents` catch → `[]`, no health. | #231 | `bootstrap().catch → process.exit(1)`; `grpc.health.v1.Health/Check`; `GlobalRpcExceptionFilter` logs the raw error and returns `INTERNAL` + `Internal error`; no `catch → []` in providers; `grpc-url.ts` validates `CMS_SERVICE_PORT` with a legacy `MESSAGE_SERVICE_*` fallback. |

---

## §1-21 scoring (backend-service weights, 100 pt)

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Type Safety | 6 | 5 | Generated proto + typed EdgeQL (48/48). −1: two `as unknown as` boundary casts in `publication.service.ts:375,398` (EdgeQL row → proto DTO shape). |
| 2 | gRPC infrastructure | 5 | 5 | `resolveGrpcUrl()` with range validation + spec, health package, global filter, shutdown hooks, fail-fast boot. |
| 3 | Authorization | 12 | 12 | Tenant interceptor + org rewrite + 48/48 filtered queries + 13 tenant e2e; every gateway mutation **and** read handler has `@RequirePermission`; no `@Public` in the cms surface; `PermissionGuard` fail-open is not reachable here. |
| 4 | Rate limiting | 4 | 2 | Gateway `@Throttle(20/60s)` on a few mutations only; publish/delete/order ride the global bucket; nothing at service level. |
| 5 | Security headers | 4 | 2 | N/A headers over gRPC. No TLS/mTLS on `:4002`; perimeter is network policy (documented). |
| 6 | Input validation | 6 | 4 | `parseContentRaw` (content-parser), UUID DTOs for content, Long→number conversion, integer order amounts with int32 guard. −2: status strings cast blind, dates not validated, proto interfaces bypass `ValidationPipe`. |
| 7 | Error handling & observability | 6 | 5 | Global filter (generic message, raw logged), `CmsServiceError` domain mapping, no `console.*`, Sentry init + `captureException` in the filter, `x-request-id` correlation interceptor (logs + Sentry tag). −1: no metrics; correlation id cannot ride the gRPC error payload (status has no fields). |
| 8 | API documentation | 4 | 4 | `README.md` service guide: domains/RPCs, tenant metadata example, error contract, health, env, scheduling, proto BC policy. |
| 9 | Testing | 8 | 7 | 12 suites / 49 unit tests (helpers, filter, gRPC url, scheduling, amount, tenant interceptor, audit, content errors) run in the quality gate; gateway cms e2e incl. tenant cases. −1: no integration test for the publish race/idempotency. |
| 10 | Dependencies | 3 | 3 | Six dead deps, cache-manager and the never-injected cache provider removed; CLI/schematics 11, jest/@types/jest 29; dead config/transport/client-option removed. |
| 11 | Configuration | 4 | 4 | Fail-fast validated `CMS_SERVICE_HOST/PORT` (legacy fallback), `GEL_DSN`, Redis, Sentry; invalid port aborts boot instead of listening on `NaN`. |
| 12 | Architectural patterns | 7 | 6 | Controller → service → provider, Bull DLQ + backoff + deterministic ids, 13 migrations. Dead builder pattern and dead cache/config removed. −1: `publication.service.ts` is 755 lines with two publish implementations. |
| 13 | Documentation | 3 | 3 | `AGENTS.md`, `README.md`, `docs/services/CMS.md` refreshed; proto BC policy; `DEPENDENCIES.md` updated. |
| 14 | Migration / BC | 4 | 3 | 13-migration chain applies cleanly in local e2e; proto BC policy documented (additive fields, reserved numbers, append-only enums). −1: no removal plan for the legacy `PublicationJob` semantics. |
| 15 | CI & quality gates | 4 | 4 | Lint, `build:sequential`, cms unit tests in the quality gate, PR-tagged e2e image; jest workers capped so the shared runner does not OOM. |
| 16 | gRPC handler hygiene | 6 | 5 | Domain `oneof` envelopes + `CmsServiceError`; unexpected errors become `INTERNAL` with a generic message; content lookups throw typed codes. −1: no deadlines; a number of order/content paths still throw plain `Error` (safe but imprecise). |
| 17 | Webhook signature | 4 | 4 | N/A — no webhooks. |
| 18 | Financial precision | 4 | 3 | `calculateOrderAmount()` uses integer minor units with count/overflow guards and honest payment errors. −1: F21 (`from == to`) is a product decision, unresolved. |
| 19 | Queue idempotency | 3 | 2 | Unique `jobId`, Bull retries reuse the job, DLQ + backoff, boot-safe delayed jobs. −1: `postId` read → send → write is still a check, not a transactional claim; financial order creation has no idempotency key. |
| 20 | Database-per-Service | 1 | 1 | Own `dbschema/` and own Gel database (`GEL_DSN` → `/cms`). |
| 21 | Multi-tenancy safety | 2 | 2 | `organizationId` required + indexed on Content/Plan/Publication; 48/48 queries filter; metadata required and rewritten; cross-tenant e2e. |
| | **Total** | **100** | **86** | Threshold ≥85 + T1 clean → **met**. |

Arithmetic: 5+5+12+2+2+4+5+4+7+3+4+6+3+3+4+5+4+3+2+1+2 = **86**.

---

## What changed since the 2026-12-09 audit

| PR | Change | Sections |
|---|---|---|
| #228 | Tenant model + interceptor + org filters + 13 cross-tenant e2e; gateway read permissions | 3, 6, 21 |
| #230 | Bull-only publish/unpublish, `scheduleDelayMs`, deterministic job ids, boot restore | 12, 19 |
| #231 | Fail-fast boot, `grpc.health.v1`, global RPC filter, generic messages, `CMS_SERVICE_*` config | 2, 7, 11, 16 |
| #232 | `Content.raw` round-trip, by-channel query fix, raw validation, order amount guard, cms unit tests + quality-gate step | 6, 9, 12, 15, 18 |
| #233 | Dead deps/cache/config/client-options removed, Nest CLI 11 + jest 29, Nest logger, plan/content audit actions, README/AGENTS/CMS docs + proto BC policy | 7, 8, 10, 13, 14 |
| this PR | Dead builder pattern removed, content errors typed as `CmsServiceError`, Sentry `captureException` + `x-request-id` correlation | 1, 7, 12, 16 |

## Remaining backlog (T3, post-production)

| Item | § | Potential |
|---|---|---:|
| TLS/mTLS on `:4002` | 5 | 2 |
| Per-endpoint throttles for publish/delete/order (or at the service boundary) | 4 | 2 |
| UUID/enum/date validation for plan/publication/order payloads | 6 | 2 |
| Metrics + correlation id in the error response (proto error shape) | 7 | 1 |
| Split `publication.service.ts`, merge the two publish implementations | 12 | 1 |
| Deprecation/removal plan for legacy `PublicationJob` semantics | 14 | 1 |
| Financial idempotency keys for order creation | 19 | 1 |
| F21 payment `from == to` (product decision) | 18 | 1 |
| Remove the remaining boundary casts in `getPublicationById` / by-plan-channel mapping | 1 | 1 |

## Verdict

**86/100, 0 open T1 — production-ready.** The T1 wave (#228–#231) removed the
structural blockers; #232–#234 closed the data, dependency, documentation and
observability debt. The remaining points are hardening items, not blockers.
