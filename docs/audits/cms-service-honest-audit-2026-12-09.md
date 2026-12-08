# cms-service Honest Audit — 2026-12-09

**Scope:** `apps/backend/cms-service/` (85 src files, 47 EdgeQL queries, 12 Gel
migrations, 4 proto domains) plus the `apps/backend/api-gateway/src/cms/` surface
that authorizes and calls it.
**Method:** grep + targeted reads across every controller, service, provider, consumer,
consumer path, schema, `main.ts`, `app.module.ts`, Dockerfile, package.json, gateway
resolvers/controllers, and the 97 gateway cms e2e tests. `tsc --noEmit` and `eslint`
were run locally. No code changes in this audit.
**Related:** [`cms-honest-audit-2026-07-24.md`](cms-honest-audit-2026-07-24.md) and
[`cms-honest-re-audit-2026-08-26.md`](cms-honest-re-audit-2026-08-26.md) cover the
**api-gateway cms domain** (88/100). This is the first readiness audit of the
**cms-service itself**; `TASKS/84-cms-service-audit-refactoring.md` already tracks its
23 architecture findings (Telegram coupling, dead schema, queue stubs).

**Headline:** **46/100, 4 Tier-1 blockers (2 critical). NOT production-ready.**
The persistence layer and gateway permission wiring are decent; the service has zero
tenant identity, so every content/plan/publication row is shared by all organizations.
Scheduling is unreliable and failures are hidden from callers and operators.

---

## T1 — blocking

| ID | Severity | Finding | Evidence |
|---|---|---|---|
| **T1-CMS-1** | CRITICAL | **Cross-tenant read.** `Content`, `Plan` and `Publication` have no `organizationId` column and every query filters by id only; lists return all rows. The gateway read routes (`GET /cms/content/:id`, `GET /cms/content`, `GET /cms/publications/:id`, `byPlan`, `byChannel`, and all `@Query` resolvers) carry `GqlAuthGuard`/`ApiKeyGuard` + `PermissionGuard` but **no `@RequirePermission`**, and `PermissionGuard` returns `true` when no permission is required. Any valid API key or JWT — even one with no cms permissions — can enumerate and read every tenant's content, plans and publications. | `dbschema/default.esdl:90-199` (no org), `dbqueries/plan/getPlans.edgeql`, `dbqueries/publication/getPublicationById.edgeql`, `api-gateway/src/cms/content/content.controller.ts:47,65`, `publication.controller.ts:53,193,214`, `auth/guards/permission.guard.ts:47-50` |
| **T1-CMS-2** | CRITICAL | **Cross-tenant write and publish.** Mutations accept foreign ids and the service never verifies ownership. `createPlan` inserts any `channelId`; `createPublication` links any `planId`/`contentId`/`channelId`; `publishPublicationById` resolves the channel **without an organization filter** (intentional bootstrap lookup) and then sends the post with `organizationId` taken **from the channel**, so an org-A user who knows an org-B channel UUID posts into org-B's Telegram channel as org-B. Order flows use the same channel lookup and charge the balance of that channel's organization. IDs are discoverable through T1-CMS-1 lists. | `publication.service.ts:80-123,275-300`, `order/order.service.ts:60-106`, `telegram/channel.proto:232-237` (bootstrap lookup), `telegram-service/.../getTelegramChannelById.edgeql` (`not exists $organizationId or ...`), `plan/plan.service.ts:36-49` |
| **T1-CMS-3** | HIGH | **Scheduled publishing cannot be trusted.** `createPublication` schedules the start with a `setTimeout` whose delay is computed from the **millisecond components** (`now.getMilliseconds() - date.getMilliseconds() + 30000`), not the date difference, so the timer fires ~30 s after creation regardless of `startDate`; a second copy of the same work is added to Bull (`publicationQueue.add('publish', …, { delay })`), so both paths race. `if (endDate) {}` is empty — a scheduled **unpublish never happens**. Timers are in-process (lost on restart), and order resenders are never started because the init call is commented out. | `publication.service.ts:104-120,318-328`, `order/reaction/order.reaction.service.ts:64-85`, `TASKS/84` F9/F15 |
| **T1-CMS-4** | HIGH | **Failures are hidden and internals leak.** `main.ts` catches a failed `listen()` with `console.error` and the process does not fail, so an orchestrator sees a running container that serves nothing. Several handlers throw plain `Error` (all order handlers, `createPlan`, `getPlans`, `getPlansByChannelIds`, `getContents`, `getPublicationStatus`) → gRPC `UNKNOWN`. The error helpers return `err.message` verbatim, so EdgeQL/DB text reaches API clients. `getContents` returns an empty list on database errors (and the plan provider's `try/catch` cannot catch the un-awaited promise it returns) — a DB outage looks like "no data". No `grpc.health.v1`, no global RPC filter, no correlation id. | `main.ts:24-26`, `order/order.controller.ts` (13 handlers, no try/catch), `plan/plan.controller.ts:32-52`, `content/content.controller.ts:56-60`, `content/content.helper.ts:32-37`, `plan/plan.helper.ts:32-37`, `publication/publication.handler.ts:69-74`, `content/providers/db.provider.ts:71-81` |

### Cross-tenant proof sketch

1. Any authenticated caller runs `getPlans` (GQL) or `GET /cms/publications/byChannel/:channelId` and receives every organization's rows with their channel UUIDs.
2. They create a publication for a foreign `planId`/`channelId` (own permission set) and call `publishPublicationById`.
3. cms-service looks the channel up by id only, takes `channel.organizationId`, and calls telegram-service `sendMessageInChannelByChannelId` with that organization — the post is published into the victim organization's channel.
4. The joins/views/emojis order flow reads the same channel and debits **that** organization's balance.

This is one root cause (the data model was never tenant-scoped) but two distinct
blocking behaviors: read disclosure and write/publish/charge escalation.

---

## §1-21 scoring (backend-service weights, 100 pt)

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Type Safety | 6 | 4 | Generated proto + typed EdgeQL clients. −2: `as unknown as` in `publication.service.ts:342,364`, `publication: any` in `publication.controller.ts:110`, `catch (e) { e.message }` in `order.reaction.service.ts:81`. |
| 2 | HTTP/gRPC infrastructure | 5 | 1 | gRPC only, url hardcoded `0.0.0.0:4002` (`common/options/index.ts`), no `grpc.health.v1`, no `enableShutdownHooks()`, no global RPC filter, listen failure swallowed (`main.ts:24`). |
| 3 | Authorization | 12 | 6 | Gateway guards all cms mutations/resolvers with permissions (20+ decorators), but the read routes (except `GET /cms/publications/:id/status`) and every `@Query` resolver have no `@RequirePermission`, and `PermissionGuard` allows when unset; no resource-ownership check anywhere; service trusts all callers. |
| 4 | Rate limiting | 4 | 2 | Gateway `@Throttle(20/60s)` on plan/content/publication create and plan update; GQL overrides are decorative (KNOWN_ISSUES #10); publish/delete/order and all reads ride the global bucket; nothing at service level. |
| 5 | Security headers | 4 | 2 | N/A over gRPC. No TLS/mTLS on `:4002`; the port is exposed as plaintext on the host in the test stack. |
| 6 | Input validation | 6 | 3 | Proto validates shape only; generated DTOs are interfaces (`ValidationPipe` is a no-op on them). No UUID/enum/date checks; `Content.raw` is parsed with bare `JSON.parse` and `files.length` (`content.service.ts:47,177`); status strings cast blind. |
| 7 | Error handling & observability | 6 | 2 | Per-domain proto error envelopes exist, but raw `err.message` is returned to clients, several handlers throw plain errors, `getContents` masks DB errors as `[]`, and there are 10 `console.log/error` calls (`publication.consumer.ts`, `publication.service.ts:691`). No Sentry capture for RPC failures, no metrics, no correlation id. |
| 8 | API documentation | 4 | 1 | 4 proto files are the only contract; no per-domain gRPC README/examples; `README.md` is the Nest starter untouched. |
| 9 | Testing | 8 | 3 | **0 unit/integration tests in cms-service.** Gateway cms e2e is strong: 97 tests (content 27, plan 35, publication 25, order 10) and runs in local/CI e2e. No scheduling, idempotency, tenant or unit coverage of the service. |
| 10 | Dependencies | 3 | 1 | Unused `@kvads/novu-module`, `@kvads/posthog-module`, `@kvads/tgstat-module`, `@kvads/logger-module` (only a commented import); dead `ContentCacheProvider` keeps `cache-manager`; `@nestjs/cli@9` against Nest 11; `jest@27` + `@types/jest@27` against `ts-jest@29`; `PUBLICATION_SERVICE_CLIENT_OPTIONS` points at a non-existent `publbication.proto`. |
| 11 | Configuration | 4 | 1 | No schema/fail-fast. `config.ts` reads `MESSAGE_SERVICE_HOST/PORT`; `parseInt(undefined)` → `NaN`; the port actually listened on is hardcoded, so env config is misleading. |
| 12 | Architectural patterns | 7 | 4 | Clean controller → service → db.provider separation, 47 generated EdgeQL queries, 12 clean migrations, Bull DLQ + backoff. −3: `publication.service.ts` is 694 lines, `order.service.ts` 388; two publish implementations (`PublicationService` vs `PublicationPublisherService`); dead cache provider registered in DI; `getPlans` catch cannot catch the promise it returns. |
| 13 | Documentation | 3 | 1 | `AGENTS.md` exists but is stale: claims ~212 files (actual 85), `@kvads/pexels-module` (not a dependency), 6 proto files (4), "every RPC returns oneof" (several throw), PostHog/cache wiring that is dead. |
| 14 | Migration / BC | 4 | 2 | 12-migration clean chain (verified by today's `pnpm test:e2e:local` CMS migrate). No proto backward-compatibility policy; no documented removal plan for the dead `telegramAppId`/`PublicationJob` semantics. |
| 15 | CI & quality gates | 4 | 3 | Lint + `build:sequential` + PR-tagged e2e image (dev.yml passes `pr-{N}-{sha}`) all green; cms e2e is exercised. −1: quality-gate runs billing and telegram unit tests but not cms (there are none), no cms-specific gate. |
| 16 | gRPC handler hygiene | 6 | 2 | Most publication/content/plan handlers map to proto errors; order handlers, `createPlan`, `getPlans*`, `getContents`, `getPublicationStatus` throw plain `Error` → `UNKNOWN`; no `RpcException` codes, no deadlines. |
| 17 | Webhook signature | 4 | 4 | N/A — no webhooks. |
| 18 | Financial precision | 4 | 2 | Order pricing is `Number(value) * count` on a string money value (float math) and the payment operation is created `from: organizationId, to: organizationId` — a self-loop whose product meaning is unresolved (`TASKS/84` F21/#91). |
| 19 | Queue idempotency | 3 | 1 | Bull retries add **new** jobs instead of reusing the failed one, no deterministic job ids, and publish is scheduled twice (setTimeout + Bull). `resend` removes a DLQ job and adds a fresh publish. Double-publish is prevented only by the `postId` check, which is racy (read → send → write). |
| 20 | Database-per-Service | 1 | 1 | Dedicated `dbschema/` + own Gel database (`GEL_DSN` → `/cms`). |
| 21 | Multi-tenancy safety | 2 | 0 | 0/47 EdgeQL queries contain `organizationId`; no cross-tenant e2e; live cross-tenant read/write paths (T1-CMS-1/2). |
| | **Total** | **100** | **46** | Threshold ≥85 + T1 clean → **not met**. |

Arithmetic: 4+1+6+2+2+3+2+1+3+1+1+4+1+2+3+2+4+2+1+1+0 = **46**.

---

## What is genuinely good

- Controller → service → provider layering is consistent; 47 generated EdgeQL queries and 12 migrations are typed and applied cleanly.
- Gateway permission coverage on cms **mutations** is complete (CmsPostCreate/Update/Delete/Restore/Publish/Resend), and e2e includes permission-denial cases.
- Bull queue has retry backoff + a DLQ + a resend path; audit log entries are written for publication actions.
- The service builds and boots inside the local e2e stack; `tsc --noEmit` and lint are clean.
- Soft-delete policies work and are consistently used.

## T2 — scored backlog

| # | Item | § |
|---|---|---|
| T2-1 | Tenant model: add `organizationId` to Content/Plan/Publication (or a tenant link), add it to cms proto requests, pass the authenticated org from the gateway, filter **every** query, and reject channel/plan/content ids from another org before mutation/publish/order. Add a cross-tenant e2e (2 orgs). | 3, 21 |
| T2-2 | Scheduling: compute delay from `date.getTime() - Date.now()`, keep exactly one scheduler (Bull delayed job), implement the `endDate` unpublish job, restore pending jobs on boot, deterministic job ids, and a transactional status transition instead of the `postId` check. | 19 |
| T2-3 | Error/ops contract: wrap every handler or add a global RPC filter, map known errors to proto codes, return a generic message (log the raw one), add `grpc.health.v1` + `enableShutdownHooks`, fail-fast `CMS_SERVICE_HOST/PORT` with validation, stop swallowing `listen()` errors. | 2, 7, 16 |
| T2-4 | Data correctness: stop overriding `Content.raw` with `{}` in `ContentDatabaseProvider.createContent` (list currently returns empty raw); validate raw with `libs/content-parser`; remove `getContents`' `catch → []` and the non-awaited catches in the plan provider so DB errors surface; fix `getPublicationsByChannelId` mapping `channelId` to `postId`. | 6, 12 |
| T2-5 | Tests: cms-service unit specs (version increment, scheduling delay math, error mapping, ownership checks, order math) and add them to the quality-gate workflow. | 9, 15 |
| T2-6 | Dependencies/docs: remove unused novu/posthog/tgstat/logger/cache deps and the dead cache provider (or implement it), align `@nestjs/cli`/`@nestjs/schematics` to 11, update jest/@types/jest, refresh `AGENTS.md`/`README.md`, document the proto BC policy, add per-domain gRPC docs. | 10, 13, 14 |
| T2-7 | Money: use integer/decimal amounts, resolve F21 (payment `from == to`) with product, and stop throwing `Not enough balance` on the success branch when `createPaymentOperation` returns no id. | 18 |
| T2-8 | Audit log: plan/content mutations have `AuditAction` enum values but never call `auditLog.recordAction` (only publications do). | 7 |

## Verdict

**46/100, 4 open T1 — not production-ready.** The gap is structural, not cosmetic:
cms-service was built before organizations existed and still has no tenant dimension,
so a fix needs a schema + proto migration, not a guard patch. Scheduling and error
handling are the next two blockers. The gateway cms domain (88/100) is in better shape,
but its score assumed the service enforced the resource contract — it does not.

**Suggested fix order:** T1-CMS-1/2 (tenant model + cross-tenant tests) → T1-CMS-3
(scheduling) → T1-CMS-4 (error/health/config) → T2-4/T2-5 (data correctness + tests)
→ T2-6/T2-7/T2-8.
