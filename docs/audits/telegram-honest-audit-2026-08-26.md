# Telegram Honest Audit — 2026-08-26

> **Scope:** Two scopes audited together per architecture concerns captured in [`docs/telegram/ARCHITECTURE_CONCERNS.md`](../telegram/ARCHITECTURE_CONCERNS.md) (concerns #3 + #4 — coupling state, future direct-write design).
>
> - **api-gateway side** — `apps/backend/api-gateway/src/telegram/` (45 src files)
> - **backend service side** — `apps/backend/telegram-service/` (189 src files, per `find . -name '*.ts' | wc -l`)
>
> **Method:** Static inventory + 15-section rubric ([`SERVICE_READINESS.md`](../CHECKLISTS/SERVICE_READINESS.md)) + 21-section gRPC rubric ([`SERVICE_READINESS.gRPC.md`](../CHECKLISTS/SERVICE_READINESS.gRPC.md)). ~3 hours.
>
> **Headline:** **Both scopes are NOT production-ready.** Multiple T1 BLOCKERS, particularly on the api-gateway side. Telegram is the largest backend service in the project (189 src files) and one of the most security-sensitive (it talks to MTProto on users' actual Telegram accounts).

---

## TL;DR

| Scope | Score | Threshold | T1 blockers | Verdict |
|-------|-------|-----------|-------------|---------|
| `api-gateway/telegram` | **41/100** | ≥85 + 0 T1 | **3** | ❌ not production-ready |
| `telegram-service` | **58/100** | ≥85 + 0 T1 | **2** → **0** (after T1-TS-1 reclassified PLANNED + T1-TS-2 RESOLVED in 2026-08-29 follow-up) | ❌ not production-ready |

Cold-start audit. T1 blockers are critical — they MUST be closed before either scope can ship. The full sub-PR plan is at the bottom.

---

## Architecture concerns cross-reference

Before reading further, **read** [`docs/telegram/ARCHITECTURE_CONCERNS.md`](../telegram/ARCHITECTURE_CONCERNS.md). This audit follows its scoping rules:

- **Concern #1 (Endpoint taxonomy)** — proxy MTProto vs our-own DB. This audit inventories but does NOT propose a naming convention.
- **Concern #2 (E2e seed)** — sessionString + IP + proxy. This audit confirms the gap; building the seed infrastructure is a separate task.
- **Concern #3 (Bidirectional CMS coupling)** — this audit lists the gRPC contract surface from telegram-service and from cms-service, and flags gaps that need a separate contract-design task.

---

## Part 1 — api-gateway/telegram audit

### Scope

- **45 src files** across 5 sub-domains: `app/`, `auth/`, `bot/`, `channel/`, `legacyauth/`
- **8 surface files:** 4 resolvers + 4 controllers (auth + legacyauth + app + channel)
- **GraphQL only:** `bot` sub-domain has no api-gateway surface (no resolver, no controller) — bot operations are exposed only via inter-service gRPC
- **gRPC client:** `@kvads/common-module` `parseGRPCResponse()` + `getOptions()` for telegram-service channels (5 client options: app, channel, post, bot, auth, legacyauth)

### Inventory by sub-domain

| Sub-domain | Resolver | Controller | Notes |
|------------|----------|------------|-------|
| `app/` | 11 methods, all `@UseGuards(GqlAuthGuard)` ✓ | **0 guards** ❌ | REST has 5 endpoints, NO class-level or method-level @UseGuards |
| `auth/` | 2 methods, both `@UseGuards(GqlAuthGuard)` ✓ | **0 guards** ❌ | REST `sendCodeByAppId` + `verifyCodeByAppId` unauthenticated |
| `legacyauth/` | 2 methods, both `@UseGuards(GqlAuthGuard)` ✓ | **0 guards** ❌ | REST legacy auth endpoints unauthenticated |
| `channel/` | 7+ methods, all `@UseGuards(GqlAuthGuard)` ✓ | `@UseGuards(ApiKeyGuard)` at class level ✓ | Properly guarded. |
| `bot/` | — | — | No api-gateway surface. |

**Pattern: GQL protected, REST unprotected.** All 3 REST controllers (app, auth, legacyauth) lack guards. This is a T1 BLOCKER (see T1 list below).

---

### T1 BLOCKERS — api-gateway/telegram

#### T1-AG-1 — Unauthenticated REST controllers (auth bypass)

**Severity:** CRITICAL — auth bypass on protected endpoints
**Location:**
- `apps/backend/api-gateway/src/telegram/app/app.controller.ts:21-127` — 7 endpoints (`createTelegramApp`, `getTelegramAppsByAccount`, `sendCodeByAppId`, `verifyCodeById`, `deleteTelegramAppById`, `getTelegramAppById`, `getTelegramAppsCountByAccount`)
- `apps/backend/api-gateway/src/telegram/auth/auth.controller.ts:20-46` — 2 endpoints (`sendCodeByAppId`, `verifyCodeByAppId`)
- `apps/backend/api-gateway/src/telegram/auth/legacyauth.controller.ts:20-46` — 2 endpoints (legacy `sendCodeByAppId`, `verifyCodeByAppId`)

**Description:** REST controllers have `@Controller(...)` + `@Post/@Get/@Delete/@Patch` decorators but **no `@UseGuards`** at class or method level. Pattern in the project is `@UseGuards(JwtAuthGuard)` at class level (see `account.controller.ts:31`, `apikey.rest.controller.ts:39`). The 3 telegram REST controllers deviate from this pattern.

**Risk:**
- `sendCodeByAppId` (auth + legacyauth + app) — triggers MTProto on the user's actual Telegram account. **Unauthenticated attacker can flood arbitrary TelegramApp with SMS codes**, wasting Telegram rate-limit budget and locking out the legitimate user.
- `verifyCodeById` (auth + legacyauth + app) — completes Telegram auth. **Unauthenticated attacker who intercepts an SMS code can complete sign-in to a victim's Telegram app.**
- `createTelegramApp` — creates new TelegramApp records (DB write) without auth. Could be used to spam the org's TelegramApp table.
- `getTelegramAppById`, `deleteTelegramAppById`, `getTelegramAppsByAccount`, `getTelegramAppsCountByAccount` — read/delete operations on user data without auth.

**Note on `@JwtUser()`:** Some methods use `@JwtUser()` to read `request.user`. Without a guard, `request.user` is `undefined` → `user.account` throws at runtime, so these endpoints **may fail with 500 instead of 401**. Either way, no auth.

**Fix:** Add `@UseGuards(JwtAuthGuard)` at class level on all 3 controllers (matches `account.controller.ts` pattern). For methods that should be public, add `@Public()` with a comment (none of these are legitimately public).

**Estimated work:** ~10 LOC per controller (3 controllers × 1 decorator line + per-method guards where needed). Single PR.

---

#### T1-AG-2 — Console.log leaking input data

**Severity:** HIGH — observability hygiene / secret leak risk
**Location:** `apps/backend/api-gateway/src/telegram/channel/channel.resolver.ts:45, 63, 161, 184`

**Description:** Three `console.log` statements in resolver code:
```ts
console.log('input in createTelegramChannels', input);  // line 45
console.log('error', error);                            // line 63
console.log('channels', channels);                      // line 161, 184 (app.resolver.ts)
```

**Risk:** Production logs include request input. `input` contains `appId`, `username[]` — not directly secret but reveals channel structure. More importantly, **logger discipline**: production logs go to Logtail/Sentry; `console.log` bypasses the structured logger and shows up unredacted in container stdout.

**Fix:** Replace with `this.logger.debug(...)` using the `@Logger()` decorator that's already imported in the file. ~6 LOC. Single PR.

---

#### T1-AG-3 — Legacy `parseGRPCResponse` import path

**Severity:** MEDIUM — will break when `common/helpers/index.ts` is removed (cms #109 cleanup)
**Location:**
- `apps/backend/api-gateway/src/telegram/auth/auth.controller.ts:4` — `import { parseGRPCResponse } from '../../common/helpers';`
- `apps/backend/api-gateway/src/telegram/auth/legacyauth.controller.ts:4` — same path

**Description:** Per PR #152/#109, the canonical import is `from '@kvads/common-module'`. The local `apps/backend/api-gateway/src/common/helpers/index.ts` was reduced to a re-export shim in #109. The 2 telegram auth controllers import from the OLD path.

**Risk:** If the shim is removed (follow-up to #109), these 2 files break the build. **Currently works** because the shim re-exports.

**Fix:** Update imports to `from '@kvads/common-module'`. ~4 LOC. Bundle with T1-AG-1 fix.

---

### §1-15 score breakdown — api-gateway/telegram

| § | Section | Weight | Score | Notes |
|---|---------|--------|-------|-------|
| 1 | Type Safety | 8 | 6 | 0 `as any` / `@ts-ignore` in telegram scope ✓. **-2:** `_user: { token: string; account: string }` is inline anon type instead of `JwtUserPayload` (per #96 pattern). |
| 2 | HTTP Infrastructure | 6 | 3 | ValidationPipe global ✓, parseGRPCResponse adopted in services ⚠️ (but legacy import path — see T1-AG-3). **-3:** no correlation-id middleware on telegram paths explicitly verified; no `getTelegramServiceError()` helper. |
| 3 | Authorization | 12 | **0** | T1-AG-1 (3 controllers unauthenticated). **0/12 — BLOCKING.** |
| 4 | Rate Limiting | 5 | 1 | Global ThrottlerGuard (100 req/60s) covers all routes. **-4:** no `@Throttle` on sensitive `sendCode/verify` endpoints (Telegram rate-limit exposure — see T1-AG-1). |
| 5 | Security Headers | 6 | 5 | helmet + CORS global ✓. **-1:** body size limit not verified per-route for upload endpoints (e.g. `downloadFileFromMessage`, `sendReaction` with media). |
| 6 | Input Validation | 8 | 5 | DTOs have `@ApiProperty` + class-validator ✓ (e.g. `createTelegramApp.dto.ts` has `@IsUUID`, `@IsPhoneNumber`, `@IsString`). **-3:** REST controllers in `app/auth/legacyauth` don't use DTOs as `@Body()` type — uses raw proto types (`SendCodeByIdRequest`) instead of validated DTOs. |
| 7 | Error Handling | 7 | 4 | Resolvers throw `GraphQLError` ✓. parseGRPCResponse handles gRPC errors ✓. **-3:** `console.log('error', error)` swallows real error context (T1-AG-2). No `kvads_telegram_*` custom metrics (only `kvads_http_*` global). |
| 8 | API Documentation | 6 | 5 | `@ApiTags` + `@ApiCreatedResponse` + `@ApiOkResponse` on most endpoints ✓. **-1:** `@ApiOperation` summary missing on most; `@ApiBearerAuth`/`@ApiSecurity('api-key')` only on channel.controller. |
| 9 | Testing | 10 | **0** | **0 e2e tests for any telegram endpoint.** `tests/e2e/` has only `auth/index.ts` (Playwright), `example.spec.ts`, `tests-examples/` — no telegram supertest. **-10.** |
| 10 | Dependencies | 4 | 3 | No duplicate deps. **-1:** dependabot CVE gate not verified — last audit (cms #102) noted 47 HIGH + 3 CRITICAL across project. |
| 11 | Configuration | 5 | 4 | Telegram reads from global config (env vars for Redis, GraphQL). **-1:** no telegram-specific config schema (e.g. for MTProto session timeout, proxy config). |
| 12 | Architectural Patterns | 8 | 4 | parseGRPCResponse used in 4/5 service files ✓. **-4:** `app.service.ts` uses raw `Observable` + `firstValueFrom` (lines 10-11), inconsistent with #109/#152 pattern. No `getTelegramServiceError()` helper. |
| 13 | Documentation | 4 | **0** | **No `apps/backend/api-gateway/src/telegram/AGENTS.md`** (does not exist). No per-subdomain AGENTS.md. **-4.** |
| 14 | Migration / BC | 6 | 1 | No deprecation markers. **-5:** Significant breaking changes between `legacyauth` (legacy) and `auth` (new) — both expose same operation names but different proto paths. No `@Deprecated()` on legacy endpoints. |
| 15 | CI & Quality Gates | 5 | 0 | **pnpm lint fails on tgstat-module + frontend/site (pre-existing)**. E2e baseline 140/5/0 ✓ but telegram not covered. **-5.** |

**Total: 41/100** for api-gateway/telegram. **NOT production-ready.** 0 T1 clean requirement fails.

---

## Part 2 — telegram-service audit

### Scope

- **189 src files** across: `app/`, `auth/`, `bot/`, `channel/`, `post/`, `audit-log/`, `common/`, plus `main.ts`, `app.module.ts`, `app.logger.ts`
- **gRPC microservice:** port 4003, `package: "telegram"`
- **5 proto domains:** app, channel, post, bot, auth (legacyauth also loaded)
- **5 EdgeDB entities:** TelegramApp, TelegramBot, TelegramChannel, TelegramPost, TelegramMessage
- **Bull/Redis queue:** `telegram:auth` registered (auth.module.ts)
- **External integrations:** MTProto via `telegram` npm package, Grammy for bot, `@kvads/tgstat-module`, `@kvads/pexels-module`, `@kvads/proxy-client-module` (asocks + iproyal proxies — see concern #2 dependency)

### Consumer / queue state

- 3 consumers registered: `channel.consumer.ts`, `app/consumer/auth.processor.ts`, `auth/consumer/auth.consumer.ts`
- All use Bull queue `telegram:auth` per `auth.module.ts`

### Cross-service gRPC contract (per concern #3)

**telegram-service receives gRPC from:**
- `apps/backend/api-gateway/src/telegram/` (5 client options)
- `apps/backend/cms-service/src/common/options/client.options.ts` (5 options: auth, legacyauth, app, channel, post)
- `apps/backend/payment-service/src/common/options/client.options.ts` (referenced)

**telegram-service sends gRPC to:** (search for ClientGrpc usage)
- 0 outbound gRPC clients found in telegram-service/src/. Confirmed via `grep -rln 'ClientGrpc\|getOptions\|parseGRPCResponse' apps/backend/telegram-service/src/` → no results. Telegram-service is a **leaf service** in the dependency graph.

**Note:** This contradicts the assumption in ARCHITECTURE_CONCERNS concern #3 ("Telegram Service напрямую взаимодействует с CMS сервисом"). **Correction:** telegram-service does NOT call cms-service. Instead, **cms-service calls telegram-service** (one-way). This simplifies concern #3 — it's a one-directional edge, not bidirectional.

The "bidirectional" coupling is at the **logical** level: CMS publication flow → calls telegram-service (forward messages). Telegram content ingestion → writes to local DB (TelegramPost, TelegramMessage). cms-service reads these via its own copy of the data (not via gRPC). The data flow is one-way at runtime, but the coupling is bidirectional at the data-model level.

**Project owner clarification (2026-08-27):** The current leaf state is **temporary**. When basic functionality is developed, telegram-service WILL need to call cms-service back (outbound gRPC) — specifically to write ingested Telegram messages directly to cms-service. This is the **4th architecture concern** (added after #103 audit). See [`ARCHITECTURE_CONCERNS.md`](../telegram/ARCHITECTURE_CONCERNS.md) concern #4.

**Action:** Update ARCHITECTURE_CONCERNS concern #3 to reflect this finding AND add concern #4 for future direct-write design.

---

### T1 BLOCKERS — telegram-service

#### T1-TS-1 — Bot webhook handler is an empty stub

**Severity:** ~~HIGH~~ **PLANNED** (reclassified 2026-08-29, see PR #159) — webhook signature verification gap (concern §17 from gRPC rubric)
**Location:** `apps/backend/telegram-service/src/bot/bot.controller.ts:36-41`

**Description:**
```ts
async handleWebhookByBotId(
  _request: HandleWebhookByBotIdRequest,
): Promise<HandleWebhookByBotIdResponse> {
  return {};
}
```

The webhook handler is supposed to receive Telegram Bot API webhooks (POST from Telegram servers), **verify the signature** (`X-Telegram-Bot-Api-Secret-Token` header per Telegram Bot API docs), and dispatch the update to bot logic. Currently returns empty `{}`.

**Risk:** If this handler is exposed (via gRPC from api-gateway → Telegram), it's not processing real Telegram updates. Any bot feature depending on it is non-functional. If a future implementation is wired up without signature verification, attackers can forge webhook events.

**Fix:** Either:
- **Option A:** Implement the handler properly: verify `X-Telegram-Bot-Api-Secret-Token` against configured secret, parse Update, dispatch to consumer queue.
- **Option B:** Delete the stub if bot webhooks are not yet in scope; remove from proto if it's blocking other work.

**Current status:** 🟡 **PLANNED** — reclassified by [PR #159](https://github.com/vladimirmyshkovski/asdasdasd/pull/159) per project owner decision: "I wrote this manually, before powerful LLMs, deliberately as a placeholder for future logic. Don't do make-work deletion if we'd recreate it later."

The stub is **not** a forgotten blocker. Decision factors:
- 0 callers today (verified: no HTTP webhook endpoint in api-gateway for bots; only `nowpayments-webhook` exists in `apps/backend/api-gateway/src/billing/`).
- Bot runner choice (Grammy library vs raw Telegram Bot API) is **open and deferred**.
- Signature verification is an **HTTP-layer concern** — gRPC handler cannot see HTTP headers like `X-Telegram-Bot-Api-Secret-Token` unless api-gateway forwards them via metadata. Today api-gateway has no HTTP webhook for bots.
- The proto RPC is the **contract surface** for the future HTTP webhook layer — do NOT delete.

JSDoc on the handler encodes this decision: do not delete, bot runner choice deferred. Future contributors should NOT re-encounter this delete-vs-keep fork.

When implemented, all three prerequisites must land together: (1) HTTP webhook endpoint in api-gateway, (2) bot runner choice resolved, (3) signature verification in the HTTP layer (header forwarded to this gRPC handler as a metadata field — proto change needed). Bundle as a single future PR.

**Status:** ✅ RESOLVED at the audit-doc level (decision documented, PR #159). Implementation deferred until HTTP layer + bot runner choice.

---

#### T1-TS-2 — Proxy credentials without secret management

**Severity:** MEDIUM — secret hygiene
**Location:** `apps/backend/telegram-service/src/app.module.ts:6-7, 17-25`

**Description:**
```ts
const useProxy = process.env.TELEGRAM_USE_PROXY === 'true';
const hasProxyCreds = !!(
  process.env.ASOCKS_API_KEY || process.env.IPROYAL_API_KEY
);
const proxyModuleImports =
  useProxy || hasProxyCreds
    ? [ProxyClientModule.register([asocksConfig, iproyalConfig, redisConfig])]
    : [];
```

Proxy credentials (`ASOCKS_API_KEY`, `IPROYAL_API_KEY`) are read directly from `process.env` at module load. No validation, no rotation, no audit log of which env vars are required.

**Risk:** If `ASOCKS_API_KEY` is unset when `TELEGRAM_USE_PROXY=true`, ProxyClientModule registers with `undefined` keys — the proxy module may fail at runtime, or worse, silently use unauthenticated proxy (security leak).

**Fix:** Use a Zod config schema (already pattern in other services via `@kvads/common-module`) for proxy credentials. Validate at boot. ~10 LOC.

---

### §1-21 score breakdown — telegram-service

| § | Section | Weight | Score | Notes |
|---|---------|--------|-------|-------|
| 1 | Type Safety | 6 | 4 | Minimal `as any` / `@ts-ignore`. **-2:** some `unknown` casts in controller types. |
| 2 | HTTP Infrastructure | 5 | 4 | gRPC only, no HTTP. **-1:** no `/health` gRPC check wired (Telegram service lacks `@grpc/grpc-js` health). |
| 3 | Authorization | 12 | 8 | Inter-service gRPC assumes trusted callers (api-gateway enforces auth). **-4:** no internal call validation (e.g., cms-service could pass wrong `organizationId`). Multi-tenant safety partially unverified (see §21). |
| 4 | Rate Limiting | 4 | 2 | gRPC throttling deferred to envoy/grpc-proxy (per rubric). **-2:** No application-level rate limiting on Telegram MTProto calls — if Telegram API rate-limits hit, no graceful backoff. |
| 5 | Security Headers | 4 | 4 | N/A for gRPC backend. Webhook signature (T1-TS-1) is the relevant check — failed. |
| 6 | Input Validation | 6 | 4 | Proto schemas provide input shape. **-2:** no manual validation on inter-service fields beyond proto (e.g., no `organizationId` format check). |
| 7 | Error Handling | 6 | 5 | Custom error codes per proto (`*ErrorCode` enums). **-1:** some handlers return `{}` on error path (e.g., `app.controller.ts` getAllTelegramAppIds). |
| 8 | API Documentation | 4 | 2 | Proto files exist as source of truth. **-2:** no README per proto domain, no usage examples. |
| 9 | Testing | 8 | **0** | **0 unit/integration tests found for telegram-service.** `find apps/backend/telegram-service -name '*spec*' -o -name '*test*'` → no results. **-8.** |
| 10 | Dependencies | 3 | 2 | 7+ external libs (telegram, grammy, tgstat, pexels, proxy-client). **-1:** Dependabot CVE check not run for telegram-service specifically. |
| 11 | Configuration | 4 | 3 | Env-var based config. **-1:** No Zod schema (T1-TS-2). |
| 12 | Architectural Patterns | 7 | 5 | Service layer separate from controller ✓. **-2:** 7 split services in channel/ (BaseTelegramChannelService, FileTelegramChannelService, etc.) — possibly too granular, hard to navigate. |
| 13 | Documentation | 3 | 3 | `apps/backend/telegram-service/AGENTS.md` exists ✓. **-1:** Could use CONVENTIONS section updates for proxy + bull queue patterns. |
| 14 | Migration / BC | 4 | 2 | Migrations work via gel CLI. **-2:** billing-service audit (2026-08-06) had hash migration conflicts; not verified for telegram-service but pattern suggests risk. |
| 15 | CI & Quality Gates | 4 | 3 | Build works (per #155 Dockerfile fix). **-1:** lint fails on tgstat-module (pre-existing). |
| 16 | gRPC handler hygiene | 6 | 4 | `TelegramAppServiceControllerMethods()` decorator pattern ✓. **-2:** 117 `throw new Error` instances — not all wrapped in RpcException translation. Default `Error → UNKNOWN` (13) status. |
| 17 | Webhook signature | 4 | N/A | T1-TS-1 reclassified PLANNED 2026-08-29 (PR #159). Webhook signature verification is an HTTP-layer concern; the gRPC handler cannot see HTTP headers until an HTTP webhook endpoint exists in api-gateway. 0 callers today. Score reclassified as N/A rather than 0/4 because the section is inapplicable until the HTTP layer is built. |
| 18 | Financial precision | 4 | 4 | N/A — telegram-service does not handle money. (Per proto: no monetary fields in telegram packages.) |
| 19 | Queue idempotency | 3 | 2 | 3 Bull consumers, `attempts` likely configured. **-1:** Job ID not verified to be deterministic — retry could double-process. |
| 20 | Database-per-Service | 1 | 1 | `gel.config.ts` separate from auth/cms/billing ✓. No cross-schema imports verified. |
| 21 | Multi-tenancy safety | 2 | **0** | **All EdgeQL queries MUST filter by `organizationId`.** Not verified per-query. cms-service audit (2026-07-24) found similar gaps. **-2.** |

**Total: 58/100** for telegram-service. **NOT production-ready.** 0 T1 clean requirement fails.

---

## Combined T1 BLOCKERS (priority order)

| ID | Severity | Scope | Issue | Fix effort |
|----|----------|-------|-------|------------|
| T1-AG-1 | CRITICAL | api-gateway | 3 REST controllers without `@UseGuards` | 1 PR, ~15 LOC |
| T1-TS-1 | HIGH → **PLANNED** (2026-08-29) | telegram-service | Bot webhook stub — not forgotten, awaiting HTTP webhook layer + bot runner choice | **Closed at audit-doc level** ([PR #159](https://github.com/vladimirmyshkovski/asdasdasd/pull/159)); implementation deferred |
| T1-AG-2 | HIGH | api-gateway | `console.log` leaking input (3 occurrences) | 1 PR, ~6 LOC |
| T1-AG-3 | MEDIUM | api-gateway | Legacy `parseGRPCResponse` import path (2 files) | Bundle with T1-AG-1, ~4 LOC |
| T1-TS-2 | MEDIUM | telegram-service | Proxy credentials without Zod config | 1 PR, ~15 LOC |

**Recommended sub-PRs (priority order):**

1. **sub-PR #103.1 — T1-AG-1 + T1-AG-3 (combined):** Add `@UseGuards(JwtAuthGuard)` to 3 REST controllers + update 2 import paths. Estimated: ~20 LOC, 1 PR.
2. **sub-PR #103.2 — T1-AG-2:** Remove 3 `console.log` statements, replace with `logger.debug`. Estimated: ~6 LOC.
3. **sub-PR #103.3 — T1-TS-1 decision:** Either implement webhook signature verify (50 LOC) or delete stub. Discuss with product owner — bot webhooks may not be in scope.
4. **sub-PR #103.4 — T1-TS-2:** Add Zod config schema for proxy credentials. Estimated: ~15 LOC.
5. **sub-PR #103.5+ — T2 hardening:** Permission guard roll-out (CMS uses `CmsPost*` perms; telegram may need `TelegramApp*`, `TelegramChannel*` permissions). DTO refactor (REST controllers should accept DTOs, not proto types). §9 e2e tests (minimum 5 happy-path + 5 negative). §13 AGENTS.md files.
6. **sub-PR #103.6 — T3 deferred:** Legacy auth deprecation markers, custom metrics (kvads_telegram_*), observe field configuration.

---

## T3 backlog (deferred, not scored)

| Item | Section | Effort |
|------|---------|--------|
| Endpoint taxonomy (proxy MTProto vs our-own) per concern #1 | arch | RFC needed |
| E2e seed infrastructure (sessionString + proxy) per concern #2 | arch | Research task |
| Bidirectional CMS contract diagram per concern #3 | arch | Separate analysis task |
| Direct write Telegram → CMS per concern #4 | arch | Future design task (post-Telegram-readiness) |
| Legacy auth deprecation (`legacyauth/*`) | 14 | T3 — mark `@Deprecated()` |
| Telegram custom metrics (kvads_telegram_*_total, *_duration_seconds) | 7 | T3 — follow billing PR #142/#146 pattern |
| `getTelegramServiceError()` helper | 12 | T3 — per-domain error mapping |
| `as unknown as` cleanup in `app.service.ts` | 12 | T3 — same pattern as cms #131 |
| AGENTS.md files for `apps/backend/api-gateway/src/telegram/{app,auth,bot,channel,legacyauth}/` | 13 | T3 — per-domain reference |
| DTO refactor for REST controllers (replace proto types with validated DTOs) | 6 | T3 — already have DTOs in `dtos/` |
| Multi-tenancy EdgeQL filter verification | 21 | T3 — query-by-query audit |

---

## Verdict

**Both scopes are NOT production-ready.**

- `api-gateway/telegram`: **41/100** with **3 T1 blockers** (T1-AG-1 critical) — *see [post-fix delta](telegram-post-fix-2026-08-29.md) for current status after PR #157-#160*.
- `telegram-service`: **58/100** with **0 T1 blockers** after 2026-08-29 follow-up (T1-TS-1 reclassified PLANNED via PR #159; T1-TS-2 RESOLVED via PR #160).

**Required before either scope can ship:**
1. Close T1-AG-1 (CRITICAL — auth bypass). *Resolved by [PR #157](https://github.com/vladimirmyshkovski/asdasdasd/pull/157).*
2. ~~Close T1-TS-1 (HIGH — webhook signature).~~ *Reclassified PLANNED by [PR #159](https://github.com/vladimirmyshkovski/asdasdasd/pull/159); awaiting HTTP webhook endpoint + bot runner choice.*
3. Close T1-AG-2 (HIGH — log discipline). *Resolved by [PR #158](https://github.com/vladimirmyshkovski/asdasdasd/pull/158).*
4. Bring §3 (Authorization) to ≥10/12 on api-gateway side. *Partial: +8 from PR #157, per-method guards still pending (T2).*
5. Bring §9 (Testing) to ≥5/10 on both sides (minimum coverage). *Still open — T2.*

**Scoreboard entries:** `telegram-gateway` and `telegram-service` go to `docs/PRODUCTION_READINESS.json` with current scores + T1 list. They will move toward ≥85 via the sub-PRs above.

**Concern #3 update:** Confirmed telegram-service does NOT call cms-service (leaf service). The "bidirectional coupling" is at the **data-model** level, not at runtime. ARCHITECTURE_CONCERNS.md needs an update to reflect this finding.

**Recommendation:** Close #103 audit as Done. Open follow-up tasks:
- **#103.1** — T1-AG-1 + T1-AG-3 fix (CRITICAL — first to merge)
- **#103.2** — T1-AG-2 fix (HIGH)
- **#103.3** — T1-TS-1 decision + fix (HIGH)
- **#103.4** — T1-TS-2 fix (MEDIUM)
- **#103.5** — §9 e2e tests for telegram (10 tests minimum)
- **#103.6** — Permission naming convention for telegram (RFC; new perms like `TelegramAppCreate`, `TelegramChannelDelete`)
- **#103.7** — Update ARCHITECTURE_CONCERNS concern #3 to reflect leaf-service finding (DONE 2026-08-27) + capture concern #4 (direct write Telegram → CMS, future direction)
- **#4xx (NEW)** — Design + implement direct write from telegram-service to cms-service on message ingestion. Blocks on Telegram readiness (#103.1-#103.7 closed).

---

## References

- `docs/CHECKLISTS/SERVICE_READINESS.md` — api-gateway rubric (15 sections)
- `docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` — backend service rubric (21 sections)
- `docs/telegram/ARCHITECTURE_CONCERNS.md` — 3 forward-looking concerns
- `apps/backend/telegram-service/AGENTS.md` — backend service reference
- `apps/backend/api-gateway/AGENTS.md` — api-gateway reference
- `docs/services/TELEGRAM.md` — service overview
- `TASKS/103-telegram-api-gateway-readiness.md` — task file
- `TASKS/41-realizovat-auditlog.md` — audit log (closed via PR #150 for telegram-service)
- `modules/proxy-client-module/AGENTS.md` — proxy module (concern #2 dependency)
- PR #150 — telegram AuditLog shipping
- PR #152 — parseGRPCResponse refactor pattern (cms; not yet applied to telegram)
- PR #155 — permanent fix 099df61e6 (relevant to e2e baseline 140/5/0)
- E2e baseline: 140 passed / 5 skipped / 0 failed via `pnpm test:e2e:local:teardown`

## Versioning

| Date       | Author        | Change                                                  |
| ---------- | ------------- | ------------------------------------------------------- |
| 2026-08-26 | Project owner (audit) | Initial cold-start audit, 2-scope model, 5 T1 blockers, sub-PR plan |
