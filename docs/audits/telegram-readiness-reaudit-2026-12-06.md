# Telegram Readiness Re-Audit — 2026-12-06

> **Follow-up to:** [`telegram-honest-audit-2026-08-26.md`](telegram-honest-audit-2026-08-26.md),
> [`telegram-post-fix-2026-08-29.md`](telegram-post-fix-2026-08-29.md)
>
> **Task:** #157 — re-score both telegram scopes against current code.
> **Method:** same 15-section (api-gateway) + 21-section (telegram-service) rubrics,
> grep + targeted reads. No code changes in this audit.

---

## TL;DR

| Scope | 2026-08-26 | 2026-08-29 | **2026-12-06** | Δ vs 08-29 | T1 open |
|---|---:|---:|---:|---:|---:|
| `api-gateway/telegram` | 41 | 57 | **67** | +10 | **2** (T1-AG-2 re-opened, T1-AG-4 new) |
| `telegram-service` | 58 | 60 | **68** | +8 | 0 (T1-TS-1 PLANNED, T1-TS-2 closed) |

Both scopes remain **NOT production-ready** (threshold ≥85 + T1 clean).

## What changed since 2026-08-29

- **#158 / PR #195** — 18 own-method e2e tests (app 7, channel 6, post 5), telegram-service
  wired into `infra/ci`, and four bugs fixed (count-route shadowing, `@Param()` DTO
  validation, API-key org propagation, soft-delete access policy migration 00019).
- **#155 / PR #186** — organizationId call-site plumbing; local + CI e2e include telegram.
- **#181** — `GlobalRpcExceptionFilter` translates raw `Error` → gRPC `INTERNAL`.
- **#163** — `@Throttle(10/60s)` on `sendCode` / `verify`.
- **#167** — `kvads_telegram_*` metrics + interceptor.
- **#182/#183** — endpoint taxonomy + `@TelegramProxy()` decorators (35 methods).
- **T2.2** — `apps/backend/api-gateway/src/telegram/AGENTS.md` added.
- **T2.5** — legacy auth endpoints carry `@deprecated` JSDoc.
- **#195** — CI e2e now passes with telegram-service (158/5/0).

---

## api-gateway/telegram — §1-15

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Type Safety | 8 | 7 | No `as any` / `@ts-ignore` in scope. −1: controllers still use inline `{ token; account }` instead of `JwtUserPayload`. |
| 2 | HTTP Infrastructure | 6 | 4 | Global ValidationPipe + correlation id + gRPC metadata. −1: no `getTelegramServiceError()` helper; −1: no per-domain error mapping. |
| 3 | Authorization | 12 | 8 | Class-level `JwtAuthGuard` on app/proxy/legacy, `ApiKeyGuard` on channel; GQL uses `GqlAuthGuard`. −4: no `PermissionGuard`/`RequirePermission` for telegram mutations; app create trusts body `organizationId` (T1-AG-4). |
| 4 | Rate Limiting | 5 | 3 | Global 100/60s + `@Throttle(10/60s)` on sendCode/verify. −2: other proxy endpoints (sendMessage/join/leave/forward) rely on global bucket only. |
| 5 | Security Headers | 6 | 5 | helmet + CORS allowlist + 50 MB body limit global. −1: no per-route body-size check. |
| 6 | Input Validation | 8 | 5 | App create + legacy auth use class-validator DTOs; global whitelist/forbidNonWhitelisted. −3: channel/proxy controllers accept raw proto interfaces as `@Body()`. |
| 7 | Error Handling | 7 | 5 | AllExceptionsFilter + correlationId + `kvads_telegram_*` metrics. −2: `console.log` remains in `app.service.ts` (`verifyCodeById`, `deactivateById`) — T1-AG-2. |
| 8 | API Documentation | 6 | 5 | `@ApiTags`, `@ApiBearerAuth`/`@ApiSecurity`, 18 `@Api*Response` decorators. −1: `@ApiOperation` on only 3 methods. |
| 9 | Testing | 10 | 4 | 18 e2e tests cover app/channel/post happy paths. −6: no tests for auth/legacy/proxy; no permission/validation/auth negative tests. |
| 10 | Dependencies | 4 | 3 | No duplicate deps. −1: dependabot CVE gate not verified for this scope. |
| 11 | Configuration | 5 | 4 | Global env config; telegram-specific Zod lives in telegram-service. −1: no gateway-side telegram config schema. |
| 12 | Architectural Patterns | 8 | 4 | Services delegate through `parseGRPCResponse`; no direct DB access. −4: `app.service.ts` still uses raw `Observable` + `firstValueFrom`; no domain helper. |
| 13 | Documentation | 4 | 3 | `telegram/AGENTS.md` (60 lines) + taxonomy + audit history. −1: no per-subdomain JSDoc/README. |
| 14 | Migration / BC | 6 | 2 | `@deprecated` JSDoc on legacy auth; proxy namespace split documented. −4: no runtime `@Deprecated()` marker; no removal date. |
| 15 | CI & Quality Gates | 5 | 5 | Lint, build, readiness, 4-image matrix and E2E all green on PR #195 (158/5/0). |
| | **Total** | **100** | **67** | |

### T1 — api-gateway/telegram

| ID | Severity | Status | Evidence |
|---|---|---|---|
| T1-AG-1 | CRITICAL | ✅ CLOSED (PR #157) | `@UseGuards(JwtAuthGuard)` on app/proxy/legacy; `ApiKeyGuard` on channel; empty auth stub has no routes. |
| T1-AG-2 | HIGH | ❌ **RE-OPENED** | `apps/backend/api-gateway/src/telegram/app/app.service.ts:267,291` — `console.log('request in verifyCodeById/deactivateById', request)` logs full request payloads. Original channel.resolver sites are clean. |
| T1-AG-3 | MEDIUM | ✅ CLOSED (PR #157) | `parseGRPCResponse` imported from `@kvads/common-module` in legacyauth; auth controller is an empty stub. |
| T1-AG-4 | HIGH | ❌ **NEW** | `app.controller.ts:createTelegramApp` passes `payload.organizationId` from the request body instead of the JWT `account`; a caller can create an app under another tenant. No ownership check. |

---

## telegram-service — §1-21

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Type Safety | 6 | 4 | Minimal `as any`; some `unknown` casts in controllers. |
| 2 | HTTP Infrastructure | 5 | 4 | gRPC only. −1: no `grpc.health.v1.Health` check for k8s. |
| 3 | Authorization | 12 | 8 | Trusted inter-service model; api-gateway enforces JWT/API key. −4: no internal `organizationId` validation on every RPC. |
| 4 | Rate Limiting | 4 | 2 | No app-level MTProto backoff/rate limiting. |
| 5 | Security Headers | 4 | 4 | N/A for gRPC; webhook signature lives in §17. |
| 6 | Input Validation | 6 | 4 | Proto schemas validate shape. −2: no format validation for inter-service ids. |
| 7 | Error Handling | 6 | 5 | Per-proto error enums; GlobalRpcExceptionFilter preserves messages. −1: some handlers still return `{}` on error paths. |
| 8 | API Documentation | 4 | 2 | Proto files are source of truth. −2: no per-domain README/examples. |
| 9 | Testing | 8 | 1 | Only `common/configs/config.spec.ts` (Zod proxy schema). No service unit/integration tests. |
| 10 | Dependencies | 3 | 3 | No duplicate/deprecated additions; Zod added at matching version. |
| 11 | Configuration | 4 | 4 | Zod `ProxyEnvSchema` fails fast when proxy enabled without credentials. |
| 12 | Architectural Patterns | 7 | 5 | Controllers → services → providers separated; 7-way channel split remains hard to navigate (−2). |
| 13 | Documentation | 3 | 3 | `telegram-service/AGENTS.md` exists with conventions. |
| 14 | Migration / BC | 4 | 2 | Gel migrations work; no documented BC policy for proto changes. |
| 15 | CI & Quality Gates | 4 | 4 | Lint/build/e2e green; service image built and exercised in CI (PR #195). |
| 16 | gRPC handler hygiene | 6 | 5 | `GlobalRpcExceptionFilter` maps raw Error → INTERNAL (118 `throw new Error` sites). −1: not all paths use structured RpcException codes. |
| 17 | Webhook signature | 4 | 0 | `handleWebhookByBotId` remains a documented stub; bot module registers no controller. PLANNED, no callers. |
| 18 | Financial precision | 4 | 4 | N/A — no monetary fields. |
| 19 | Queue idempotency | 3 | 2 | Bull consumers exist; job-id determinism not verified. |
| 20 | Database-per-Service | 1 | 1 | Separate `telegram` Gel database/schema. |
| 21 | Multi-tenancy safety | 2 | 1 | 38/44 `dbqueries/*.edgeql` contain `organizationId`; 6 are inserts/global id lists (`getAllTelegramAppIds`, channel bulk inserts) needing review. |
| | **Total** | **100** | **68** | |

### T1 — telegram-service

| ID | Severity | Status | Evidence |
|---|---|---|---|
| T1-TS-1 | HIGH | 🟡 PLANNED (not blocking) | Bot webhook stub retained by owner decision; `TelegramBotModule` registers no controller, so the RPC has 0 callers. Revisit with HTTP webhook endpoint + bot runner. |
| T1-TS-2 | MEDIUM | ✅ CLOSED (PR #160) | `ProxyEnvSchema` in `src/common/configs/config.ts` + `config.spec.ts`. |

---

## Remaining gaps / recommended follow-ups

| Priority | Item | Scope |
|---|---|---|
| **T1** | Remove `console.log` payloads in `app.service.ts` (2 sites) | api-gateway |
| **T1** | Derive app `organizationId` from JWT in `createTelegramApp`; add tenant test | api-gateway |
| T2 | Register `TelegramBotController` + implement bot list/count | telegram-service |
| T2 | DTO refactor for channel/proxy `@Body()` (replace proto interfaces) | api-gateway |
| T2 | Permission model for telegram mutations (`TelegramApp*`, `TelegramChannel*`) | api-gateway |
| T2 | Negative e2e: 401/403/400 for telegram REST | api-gateway |
| T2 | Service unit/integration tests (providers + error paths) | telegram-service |
| T3 | Per-endpoint throttles on remaining proxy methods | api-gateway |
| T3 | Review `getAllTelegramAppIds` cross-tenant exposure | telegram-service |
| T3 | gRPC health check for k8s | telegram-service |

## Addendum — T1 closure (#159 / PR #201)

- **T1-AG-2** closed: the last two `console.log` payloads removed from
  `app.service.ts` (`verifyCodeById`, `deactivateById`).
- **T1-AG-4** closed: `createTelegramApp` takes `organizationId` from the JWT account;
  e2e sends a mismatched body org and still reads the app via the JWT org.
- Gateway score rises **67 → 70** (T1 clean). Remaining gap is T2 hardening (§9 negative
  tests, permission model, DTO refactor), not a blocker.

## Addendum — bot controller (#160 / PR #202)

- `TelegramBotModule` now registers `TelegramBotController` with the generated
  `@TelegramBotServiceControllerMethods()` decorator.
- `GetTelegramBotsByAccount` and `GetTelegramBotsCountByAccount` are implemented;
  create/get/list/count are covered by 4 gRPC e2e tests.
- `HandleWebhookByBotId` remains PLANNED (T1-TS-1).

## Addendum — negative e2e (#161 / PR #203)

- 15 negative tests: app 401/400, channel 401/400, proxy/legacy 401,
  proxy verify without code 400.
- Gateway score **70 → 72** (§9 4 → 6). Permission-model negative tests (403) remain T2.

## Addendum — channel DTOs (#162 / PR #204)

- `CreateTelegramChannelDto` / `UpdateTelegramChannelDto` replace raw proto bodies; global
  ValidationPipe now enforces UUIDs, required fields and max lengths.
- 2 negative tests (create without appId, update without fields) → 400.
- Gateway score **72 → 75** (§6 5 → 8).

## Addendum — permission model (#163 / PR #205)

- 8 permissions (`TelegramApp*`, `TelegramChannel*`) + migrations 00020/00021.
- `PermissionGuard` on app/channel/proxy/legacy controllers; 403 tests for no-permission
  app/channel list.
- Gateway score **75 → 79** (§3 8 → 12).

## Addendum — app service refactor (#164 / PR #206)

- `getTelegramAppServiceError` + `unwrapTelegramAppResponse`; all app methods use
  `parseGRPCResponse`; raw `firstValueFrom` removed.
- telegram-service count=0 is a success (new orgs get 0, not 400).
- Gateway score **79 → 83** (§2 +1, §12 +3). Remaining to 85: channel log/error cleanup and
  runtime deprecation marker.

## Addendum — production-ready (#165 / PR #207)

- Channel list/count no longer bypass structured logging with `console.error`; they use the
  standard `parseGRPCResponse` → `BadRequestException` path.
- Legacy auth returns `Deprecation: true` + Swagger `deprecated: true`.
- Gateway score **83 → 85**, status **production-ready**, 0 T1.

## Addendum — service unit tests (#167 / PR #209)

- Bot/post services covered with mocked DB providers (create/get/list, create+fileIds,
  get/count/update/delete); 4 suites / 15 unit tests total.
- telegram-service score **68 → 70** (§9 1 → 3). Remaining: app/channel provider tests.

## Addendum — provider tests + orgId guard (#170 / PR #212)

- App/channel DB provider unit tests (update dispatch, count fallback, delegation);
  7 suites / 27 tests total.
- Global `OrganizationIdGuard` rejects malformed non-empty `organizationId` with gRPC
  `INVALID_ARGUMENT` before EdgeQL casts.
- telegram-service score **70 → 72** (§3 9→10, §9 3→4).

## Addendum — EdgeQL count + Bull job ids (#171 / PR #213)

- Bot count uses a real EdgeQL `count(...)`; list query now includes `name`, removing the
  per-bot N+1 fetch.
- `sendCode`/`verifyCode` producers use deterministic Bull job ids with
  `removeOnComplete: true` — duplicate queued/active MTProto jobs are dropped, later retries
  still work.
- telegram-service score **72 → 74** (§9 4→5, §19 2→3).

## Addendum — gRPC health (#172 / PR #214)

- Standard `grpc.health.v1.Health/Check` registered; proto copied into the runtime image.
- Real e2e probe loads health.proto and asserts `SERVING` against the telegram container.
- telegram-service score **74 → 75** (§2 4→5).

## Verification

```bash
pnpm readiness:check          # scoreboard diff vs HEAD~1
pnpm --filter @kvads/api-gateway lint
pnpm --filter @kvads/telegram-service lint
pnpm test:e2e:local:teardown  # 189 passed / 5 skipped / 0 failed
```

## Addendum — gRPC docs + multi-tenancy review (#175 / PR pending)

- §8 (+2): per-proto-domain docs in `docs/telegram/grpc/` (app, auth, bot,
  channel, post, legacyauth, telegram) with RPC tables, response-envelope and
  tenancy rules.
- §21 (+1): `docs/telegram/MULTITENANCY_QUERY_REVIEW.md` records a verdict for
  each of the 6 queries without `organizationId`.
- Fixed while reviewing: gateway now verifies a caller-supplied `appId` against
  the JWT organization before `CreateTelegramChannel`; telegram-service
  `SetAdminedPublicChannels` verifies every `appId` against
  `request.organizationId` before the bulk insert.
- Score: telegram-service **75 → 78**. Backlog ceiling is 84; a fresh honest
  audit is required to cross 85.
