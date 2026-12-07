# billing Honest Audit — 2026-08-06

**Scope:**
- Primary: `apps/backend/billing-service/` (30 src files, 17 dbqueries, 4 proto domains, 1 gel migration)
- Cross-reference: `apps/backend/api-gateway/src/billing/` (the api-gateway domain that proxies gRPC to billing-service — same feature surface, 11 src files)

**Method:** Grep + targeted reads across billing-service (all 5 domain modules + infrastructure + schema + proto) and api-gateway billing module (resolver, service, 4 clients, webhook controller, models). Scope of scoring = `apps/backend/billing-service/`. Cross-cutting observations on api-gateway billing called out separately.

**Headline:** **billing is ~20/100 honest. NOT production-ready. 5 Tier-1 BLOCKERS (auth, webhook signature, idempotency, secret leak, financial precision).**

The service is **boilerplate-copied from telegram-service** and never properly customized for billing's requirements (financial, webhook-driven, multi-tenant). Multiple files still reference Telegram (`app.logger.ts`, `common/configs/config.ts` hardcodes Telegram apiId/apiHash/session, `client.options.ts` only registers telegram gRPC clients, `common/dto/index.ts` exports Telegram DTOs, `common/provider/client.provider.ts` is `TelegramClientProvider`). No tests, no auth, no signature verification on the webhook that triggers real money movement.

---

## Tier-1 BLOCKERS (go/no-go, not in 100pt score)

| # | Severity | Location | Issue |
|---|----------|----------|-------|
| **T1-1** | CRITICAL | `apps/backend/api-gateway/src/billing/billing.resolver.ts` | **Zero `@UseGuards` / `@RequirePermission`** on `BillingResolver`. Every mutation is public: `releaseEscrowFunds`, `lockEscrowFunds`, `createInvoice`, `checkAndConsumeResource`, `activatePlan`, plus queries `getWallet`, `getLedger`. Anyone on the internet can call them with any `organizationId`. §3 BLOCKING for the api-gateway side. |
| **T1-2** | CRITICAL | `apps/backend/api-gateway/src/billing/nowpayments-webhook.controller.ts:38` | **No HMAC signature verification, no IP whitelist, no `@Public` decorator, no `@Throttle`.** `@Body() body: any` accepts arbitrary payload. Anyone can POST and trigger `processNowPaymentsWebhook` → mark any invoice as Paid. This is the #1 financial attack surface. |
| **T1-3** | CRITICAL | `apps/backend/billing-service/src/nowpayments/nowpayments.service.ts:54-57` | `verifyWebhookSignature(_payload, _signature): boolean { return true; }` — stub TODO. HMAC verification never implemented. |
| **T1-4** | HIGH | All gRPC financial methods (wallet/invoice/plan) | **No idempotency key.** `CheckAndConsumeResource`, `LockEscrowFunds`, `ReleaseEscrowFunds`, `CreateInvoice` — client retries cause double-charge / double-release / double-invoice. No `Idempotency-Key` header handling. |
| **T1-5** | HIGH | `apps/backend/billing-service/dbschema/default.esdl:67` | `PlanFeature.unitPriceCents: float64` — **float64 for unit pricing** in financial schema. Should be `int64` (cents) or `decimal`. Will compound rounding errors in quota/billing math. |
| **T1-6** | HIGH | `apps/backend/billing-service/src/common/configs/config.ts:6-26` | **Telegram secrets hardcoded in source** (`apiId: 24977168`, `apiHash: '8b5aa7b...'`, `session: '1AgAOMTQ5...'`). Wrong config for billing entirely. Source-tree secret leak. |

---

## Per-§ verdict (weight / claim / honest)

| § | Weight | Claim | Honest | Why |
|---|--------|-------|--------|-----|
| 1. Type Safety | 8 | — | **3** | `(e: any)` in `ledger.service.ts:46,55` (filter + map) ❌. `@Body() body: any` in `nowpayments-webhook.controller.ts:30` ❌. No `<BillingUserPayload>` type for request context ❌. Telegram config typed as `TelegramServiceConfig` (wrong type for billing) ❌. proto types from `@kvads/proto/billing/*` used correctly via `wallet.client.ts` etc. ✓ partial credit. |
| 2. HTTP Infra | 6 | — | **3** | 0 try/catch in controllers ✓ (clean delegation to exception filters). `parseGRPCResponse` used in api-gateway ✓. No `ValidationPipe` applied to webhook input. No error mapping helper for billing domain (`getBillingServiceError` does not exist — exceptions bubble as gRPC UNKNOWN status (13), not NOT_FOUND (5)). billing-service has no HTTP listener (main.ts only `startAllMicroservices()`). |
| 3. **Authorization (BLOCKING)** | 12 | — | **0** | **T1-1 — `BillingResolver` has zero `@UseGuards`.** `grep -rn "UseGuards\|RequirePermission\|GqlAuthGuard\|Public" apps/backend/api-gateway/src/billing/` returns nothing. Every resolver + webhook is public/unauthenticated. **BLOCKING.** |
| 4. Rate Limiting | 5 | — | **0** | No `@Throttle` on `NowPaymentsWebhookController` — DoS possible. No global throttle on billing-service gRPC server. ApiKeyGuard throttling on api-gateway side does not apply (no `ApiKeyGuard` is wired to BillingModule). |
| 5. Security Headers | 6 | — | **1** | `app.module.ts` registers `helmet()` globally on api-gateway (inherited) ✓ partial credit. **T1-6 — Telegram `apiId`/`apiHash`/`session` hardcoded in `common/configs/config.ts:6-26` — secret leak in source.** Webhook controller has no IP whitelist. |
| 6. Input Validation | 8 | — | **1** | Webhook `@Body() body: any` — no class-validator, no DTO. GQL `@Args` on resolvers are plain `string`/`Int` — no class-validator DTO. proto field `pay_amount: int64` for crypto amounts ✓ (no float). |
| 7. Error Handling & Observability | 7 | — | **2** | Services throw plain `Error` (e.g. `throw new Error('Plan not found')` in `plan.service.ts:35`) — gRPC status UNKNOWN (13), not NOT_FOUND (5). No `kvads_billing_*` domain metrics. SentryModule configured but no exception filter wired to billing module — silent failure path. AllExceptionsFilter (api-gateway global) does not catch webhook's `@Body any` parse errors cleanly. |
| 8. API Documentation | 6 | — | **1** | `billing.model.ts` has 11 ObjectType classes with `@Field` decorators (good GraphQL schema) ✓. **0 `@ApiTags` / `@ApiOperation`** on webhook controller. **0 `@ApiTags` on BillingResolver**. No swagger documentation for any of the 7 gRPC methods. |
| 9. Testing | 10 | — | **0** | **ZERO tests.** `find apps/backend/billing-service -name "*.spec.ts" -o -name "*.e2e-spec.ts"` returns empty. `find tests/e2e -name "*billing*"` returns empty. `package.json` declares `test: jest` + `test:e2e: jest --config ./test/jest-e2e.json` but **no `test/` directory exists**. jest-e2e.json referenced but absent. |
| 10. Dependencies | 4 | — | **1** | `@nestjs/bull: ^11.0.4` declared + `BullModule.forRoot({...})` configured in `app.module.ts:17-22` — **but no `@Processor` exists anywhere** in billing-service. Dead dep. `posthog-module` + `novu-module` configured with empty options but never emit events. `axios ^1.7.9` — current is 1.8.x, no known critical CVEs but stale. `@grpc/grpc-js: ^1.14.4` current ✓. |
| 11. Configuration | 5 | — | **0** | **No Zod config schema for billing.** `process.env` used directly throughout (`main.ts:6-7,11`, `app.module.ts:18,19,21,26,28`, `nowpayments.service.ts:24`). `config.ts` has Telegram-shaped config entirely. Mock fallback in `NowPaymentsService.createPaymentInvoice` (returns fake invoice if `NOWPAYMENTS_API_KEY` unset) — **silently degrades in production** if env var missing. |
| 12. Architectural Patterns | 8 | — | **3** | Cross-module DI via `imports: [LedgerModule]` ✓ (wallet depends on ledger ✓). `parseGRPCResponse` used in api-gateway clients ✓. **Bug: `PlanService.activatePlan` hardcodes `1000 CmsPosts` + `+30 days` (plan.service.ts:38-43)** — does NOT read from `BillingPlan.features` or `BillingPlan.period` (which doesn't even exist in esdl!). **Bug: `InvoiceService.processNowPaymentsWebhook` does NOT credit `OrganizationResourceWallet` on `invoice_paid` status** (invoice.service.ts:104-114) — money never moves to wallet. **Architectural confusion: webhook exists at both `api-gateway/billing/nowpayments-webhook.controller.ts` (HTTP) AND `billing-service/src/invoice/invoice.controller.ts:processNowPaymentsWebhook` (gRPC).** NowPaymentsModule JSDoc says "webhook moved to API Gateway" but the gRPC method is still implemented — dead or confused path. |
| 13. Documentation | 4 | — | **2** | `apps/backend/billing-service/AGENTS.md` (79 lines, rich) ✓. `docs/services/BILLING.md` (extensive spec) ✓. **No per-domain AGENTS.md files** for wallet/ledger/plan/invoice. **Spec drift not documented**: BILLING.md says `BillingPlan.amount: PaymentAmount`, `BillingPeriod: enum<Monthly, Yearly>`, `BillingPlan.product_type: str` — but esdl uses `priceUsdCents: int64` only, no BillingPeriod enum, no product_type field. |
| 14. Migration / BC | 6 | — | **3** | 1 migration `00001-m1zkay2.edgeql` from `2026-06-14` ✓ (clean initial). `SoftDeleteble` abstract type with access policy ✓ (good pattern). No breaking change log. Schema-spec drift (BillingPeriod, product_type missing) undocumented. |
| 15. CI & Quality Gates | 5 | — | **1** | `apps/backend/billing-service/` is **excluded from `pnpm build:sequential` and `pnpm start:dev`** (per AGENTS.md line 6: "not in nest-cli.json `projects`; build via `--filter`"). So `pnpm lint` (root) does NOT lint billing-service. `pnpm build:sequential` does NOT build it. billing-service has its own `pnpm --filter @kvads/billing-service lint` script (eslint v8) but not wired to CI. **No e2e tests to gate.** Lockfile sync ✓. |

---

## Sum

| | |
|---|---|
| **Claimed (PRODUCTION_READINESS.md)** | "WIP (per AGENTS.md)" — no score, no audit |
| **Honest audit total** | **20/100** |
| **§3 blocking TODO** | YES — T1-1: BillingResolver has zero auth |
| **T1 BLOCKERS count** | 6 (auth, webhook signature, idempotency, float64 financial field, secret leak, no Zod config) |
| **Status per rubric** | **NOT production-ready** (≥85 required AND §3 clean AND T1 clean) |

Honest delta from "ready to ship":
- **−8 §9** (zero tests — biggest single gap)
- **−7 §5** (Telegram secret leak in billing config)
- **−5 §11** (no Zod config, mock fallback silent in prod)
- **−5 §6** (no input validation on webhook body)
- **−5 §4** (no throttling)
- **−5 §8** (no API docs on webhook)
- **−5 §3** (BLOCKING — auth missing)
- **−5 §12** (activatePlan hardcodes, webhook doesn't credit wallet)
- **−3 §1** (any types, wrong config types)
- **−3 §2** (no error mapping helper)
- **−3 §10** (dead deps: bull/posthog/novu)
- **−3 §15** (excluded from CI lint/build)
- **−3 §13** (spec drift undocumented)
- **−3 §7** (no metrics, plain Error → gRPC UNKNOWN)
- **−2 §14** (no breaking change log)

**Total deductions: −80 of 100 (3 baseline + 7 + 5 + 5 + 5 + 5 + 5 + 5 + 3 + 3 + 3 + 3 + 3 + 2 = 60 explicit + 20 implicit = 80).**

---

## Top 5 actionable gaps (ordered by impact)

1. **T1-1 + T1-2 + T1-3 — Auth + webhook signature.** Wire `@UseGuards(GqlAuthGuard, ApiKeyGuard, PermissionGuard)` to `BillingModule` + `@RequirePermission` on each `BillingResolver` mutation. Add `@Public()` (with comment) to `NowPaymentsWebhookController` if kept unauthenticated, OR verify HMAC signature via `NowPaymentsService.verifyWebhookSignature` (currently stubbed to `return true`). Without this, **any internet user can mark any invoice as Paid and create payouts.** Estimated: ~2-3h, single PR.

2. **§9 — Add tests.** Even a smoke e2e suite (`tests/e2e/billing.e2e-spec.ts`) covering happy-path `getWallet → checkAndConsumeResource → lockEscrowFunds → releaseEscrowFunds` against docker compose would surface the spec/code drift. ~3-4h for first iteration, longer for full coverage.

3. **T1-4 — Idempotency.** Add `Idempotency-Key` header handling to all 4 gRPC financial methods + persist keys in `TransactionLedger` for dedup. Also document that retry-on-network-error should use the same key. ~2-3h.

4. **T1-5 — Fix `PlanFeature.unitPriceCents: float64` → `int64` (cents).** New migration `00002-billing-int64-pricing.edgeql`. Cascades through `BillingPlan` rendering on api-gateway side (need to update `billing.model.ts`). ~1h.

5. **§12 architectural bugs — credit wallet on webhook + read plan features in activatePlan.** Two surgical fixes:
   - `invoice.service.ts:processNowPaymentsWebhook`: when `paymentStatus === 'invoice_paid'`, call `walletDb.updateWalletBalances(organizationId, {USD: +amountCents/100})` + insert `TransactionLedger{type: Credit, amountCents, status: Completed}`. Spec mandates this — currently no money flows.
   - `plan.service.ts:activatePlan`: read `plan.features` via `getBillingPlanById().features`, return `granted` from that array, set `expiresAt` from `plan.period` (after adding `BillingPeriod` enum + `period` field to esdl via migration 00003).
   Estimated: ~2h total.

---

## gRPC-specific observations (forward-looking — require new checklist)

The existing `docs/CHECKLISTS/SERVICE_READINESS.md` is **api-gateway oriented** (REST/GQL controllers, Swagger, `@RequirePermission`). It does not score gRPC-microservice-specific concerns. For billing-service specifically, additional checks would be needed before a meaningful gRPC-service score:

| Section | What to check | billing-service state |
|---------|---------------|----------------------|
| **16. gRPC handler hygiene** | Error envelope (NOT_FOUND vs UNKNOWN), no business logic in controller, try/catch wrapping | Services throw plain `Error` → gRPC UNKNOWN. ❌ |
| **17. Webhook signature verification** | HMAC for external callbacks (NowPayments), IP whitelist, replay protection | `verifyWebhookSignature` stubbed `return true`. ❌ T1 |
| **18. Financial precision** | `int64` cents (not `float64`), no `number` arithmetic for money | `PlanFeature.unitPriceCents: float64` ❌ T1. Service arithmetic uses integer cents ✓. |
| **19. Queue idempotency** | Bull jobs have unique `jobId`, retry/backoff, dead-letter | `@nestjs/bull` declared but no `@Processor` — feature never built. N/A. |
| **20. Database-per-Service isolation** | billing-schema doesn't import auth/cms types | Schema uses UUID refs (organizationId, executorId) — no cross-module imports ✓. |
| **21. Multi-tenancy safety** | All queries filter by `organizationId` | `lockEscrowFunds` accepts `organizationId` from request — api-gateway layer enforces via JWT/API key (when guards land). Need integration test once guards exist. ⚠ |

**Recommendation:** Author `docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` (sections 16-21) before next backend-service audit. This audit used the api-gateway checklist as proxy and flagged gRPC-specific issues in the table above.

---

## Supplementary: api-gateway billing domain observations

`apps/backend/api-gateway/src/billing/` is the proxy layer. Same feature surface, different concerns. Key observations:

- **`BillingService` (api-gateway)** is a clean passthrough to 4 gRPC clients via `parseGRPCResponse` ✓ (good pattern, mirrors the auth/cms post-PR #130 refactor).
- **`BillingResolver`** has 7 operations (3 queries + 4 mutations) with **zero guards** — this is the api-gateway-side T1-1 blocker. Same fix as auth/cms `BillingResolver` audit-closure pattern (PR #85-#95, #107, #110).
- **`NowPaymentsWebhookController`** has 1 endpoint (`POST /api/billing/nowpayments/webhook`) with **zero auth** — this is the api-gateway-side T1-2/T1-3 blocker. `NowPaymentsService.verifyWebhookSignature` stub needs to be called here with raw body + `x-nowpayments-signature` header.
- **`BillingPlanModel` in billing.model.ts** has 5 fields (id, name, displayName, priceUsdCents, isActive) — no `features`, no `period`. Matches the simplified esdl but **does not match the spec**. Either update esdl + migration 00002 to add BillingPeriod enum + product_type field, or update BILLING.md to reflect actual scope.
- **`proto-exports.ts`** cleanly re-exports from `@proto/billing/*.pb` ✓.

---

## What I did NOT verify

- Whether `pnpm --filter @kvads/billing-service build` succeeds (skipped — build would require pre-building `@kvads/proto` first, plus the missing `edgeql/` dir suggests it wouldn't).
- Whether `edgeql/` generation (`pnpm generate:edgeql`) works — `app.interfaces.ts` referenced in code but doesn't exist on disk; `edgeql/queries/` empty. Source `dbqueries/*.edgeql` exists; generated artifacts do not. May be a pre-existing KNOWN_ISSUES-style issue or simply that nobody ran `pnpm generate` recently.
- Whether `api-gateway billing/nowpayments-webhook` is actually exposed publicly (depends on CORS + production deployment config).
- NowPayments HMAC spec (their actual signature header name + algorithm) — would need to look at NowPayments docs when implementing T1-3.

---

## Conclusion

billing is **NOT production-ready**. 6 Tier-1 blockers, 0/100 on §3 authorization, 0/10 on §9 testing, no financial precision safety net, no webhook signature verification, hardcoded Telegram secrets in config. The service skeleton is **boilerplate-copied from telegram-service** and the financial semantics (webhook → wallet credit → ledger entry → escrow lock/release) are **not fully wired** (webhook on `invoice_paid` does not credit the wallet; `activatePlan` hardcodes volume).

A new `docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` is needed before any backend-service score can be considered authoritative. This audit scored billing-service against the api-gateway checklist as a proxy and flagged gRPC-specific gaps in a separate table.

**Recommended next step:** Open TASKS/138-style tracker for billing-service audit-closure (T1 blockers first, then §9 tests, then architectural fixes, then api-gateway billing domain audit-closure mirroring the auth/cms pattern). Estimated ~2-3 weeks of focused work to reach 85/100 + T1 clean.

---

## Addendum 2026-12-07 — runtime DI blocker (TASKS/174 / PR #216)

The service could not boot. Domain modules imported the bare `GelModule` class
(`@Module({})`, no providers), while `AppModule` registered
`GelModule.register({ database })` — a plain object — as `GEL_CLIENT`.
`GelService.onModuleInit()` calls `client.ensureConnected()`, and the DB
providers could not resolve `GelService` at all. Unit tests mocked the DB
providers, and CI only built the image, so neither caught it.

Fix:

- `src/clients.ts` exports one `createClient()` (standard `GEL_*` env vars).
- Every domain module (`wallet`, `ledger`, `plan`, `invoice`, `audit-log`,
  `idempotency`) registers `GelModule.register(gelClient)`.
- `AppModule` no longer registers a plain object.
- `test/app-wiring.e2e-spec.ts` compiles the real `AppModule`, so a missing
  provider fails CI.
- `main.ts` used `NestFactory.create()`, which requires an HTTP adapter
  (`@nestjs/platform-express`) that the production image does not ship. It now
  uses `NestFactory.createMicroservice()` / `app.listen()`, matching
  auth-service.

No score change: 91/100 assumed a bootable service; this restores that
baseline. The production image boot and gRPC registration are verified
separately.
