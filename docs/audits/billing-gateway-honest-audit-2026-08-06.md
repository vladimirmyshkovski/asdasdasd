# billing-gateway Honest Audit — 2026-08-06

**Scope:** `apps/backend/api-gateway/src/billing/` (11 src files, 610 LOC) — the api-gateway proxy layer for `apps/backend/billing-service/`. Cross-cutting reference: [`billing-service-honest-audit-2026-08-06.md`](./billing-honest-audit-2026-08-06.md) (backend microservice scored 20/100).

**Method:** Grep + targeted reads across 11 src files (BillingModule, BillingService, BillingResolver, 4 gRPC clients, NowPaymentsWebhookController, billing.model.ts, proto-exports.ts, index.ts). Cross-referenced with billing-service audit for shared T1 surface.

**Headline:** **billing-gateway is ~45/100 honest. NOT production-ready. 4 Tier-1 BLOCKERS (no auth on BillingResolver, no HMAC on NowPaymentsWebhookController, no throttle on webhook, `@Body() body: any`).**

---

## Tier-1 BLOCKERS (go/no-go, not in 100pt score)

| # | Severity | Location | Issue |
|---|----------|----------|-------|
| **T1-A** | CRITICAL | `apps/backend/api-gateway/src/billing/billing.resolver.ts:1-111` | **Zero `@UseGuards` / `@RequirePermission`** on `BillingResolver`. Every mutation is public: `releaseEscrowFunds`, `lockEscrowFunds`, `createInvoice`, `checkAndConsumeResource`, `activatePlan`, plus queries `getWallet`, `getLedger`. Anyone on the internet can call them with any `organizationId`. §3 BLOCKING. |
| **T1-B** | CRITICAL | `apps/backend/api-gateway/src/billing/nowpayments-webhook.controller.ts:30` | **No HMAC signature verify, no IP whitelist, no `@Throttle`, `@Body() body: any`** accepts arbitrary payload. Anyone can POST and trigger `processNowPaymentsWebhook` → mark any invoice as Paid. Pairs with billing-service T1-3 (`verifyWebhookSignature` stub returns `true`). |
| **T1-C** | HIGH | `apps/backend/api-gateway/src/billing/billing.resolver.ts` + `nowpayments-webhook.controller.ts` | **No `@Throttle` on any endpoint.** Webhook vulnerable to DoS (any spammer fills the bucket). Mutations vulnerable to credential-stuffing/brute-force. |
| **T1-D** | HIGH | `apps/backend/api-gateway/src/billing/nowpayments-webhook.controller.ts:30` | **`@Body() body: any`** explicit `any` in TS. No class-validator, no DTO. Pairs with billing-service `verifyWebhookSignature(_payload, _signature)` stub → attack surface. |

---

## Per-§ verdict (weight / claim / honest)

| § | Weight | Claim | Honest | Why |
|---|--------|-------|--------|-----|
| 1. Type Safety | 8 | — | **6** | `@Body() body: any` in `nowpayments-webhook.controller.ts:30` ❌. No `<BillingUserPayload>` interface ❌ (no JWT/API-key user context types). proto types from `@kvads/proto/billing/*` used correctly via `wallet.client.ts` etc. ✓ partial credit. |
| 2. HTTP Infra | 6 | — | **4** | `parseGRPCResponse` used in 4 gRPC client files ✓. No ValidationPipe applied to webhook ❌. No error mapping helper for billing domain (`getBillingServiceError` doesn't exist) — exceptions bubble as gRPC UNKNOWN (13) ❌. No try/catch duplication ✓ (good pattern, but ALL depends on AllExceptionsFilter in api-gateway global). |
| 3. **Authorization (BLOCKING)** | 12 | — | **0** | **T1-A — `BillingResolver` has zero `@UseGuards`.** `grep -rn "UseGuards\|RequirePermission\|GqlAuthGuard\|Public" apps/backend/api-gateway/src/billing/` returns nothing. Every resolver + webhook is public/unauthenticated. **BLOCKING.** |
| 4. Rate Limiting | 5 | — | **1** | No `@Throttle` on any endpoint (T1-C). Global `ThrottlerGuard` (100/60s) applies ✓ partial credit. No per-endpoint limits for webhook or financial mutations. |
| 5. Security Headers | 6 | — | **2** | `helmet()` global on api-gateway ✓ partial credit. **Webhook no IP whitelist** (NowPayments publishes IP ranges, not whitelisted) ❌. **Webhook no HMAC verify** (T1-B) ❌. |
| 6. Input Validation | 8 | — | **1** | Webhook `@Body() body: any` (T1-D). GQL `@Args` on resolvers are plain `string`/`Int` — no class-validator DTO ❌. proto field `pay_amount: int64` ✓ (no float). |
| 7. Error Handling & Observability | 7 | — | **3** | Services throw plain `Error` → gRPC UNKNOWN (carried from billing-service). No `kvads_billing_*` domain metrics ❌. AllExceptionsFilter (api-gateway global) does catch exceptions, but `@Body any` parse errors propagate ❌. |
| 8. API Documentation | 6 | — | **2** | `billing.model.ts` has 11 ObjectType classes with `@Field` decorators (good GraphQL schema) ✓. **0 `@ApiTags` / `@ApiOperation`** on webhook controller. **0 `@ApiTags` on BillingResolver**. No swagger for any of the 7 gRPC methods. |
| 9. Testing | 10 | — | **0** | **ZERO tests.** `find tests/e2e -name "*billing*"` returns empty. `find apps/backend/api-gateway -name "*billing*.spec.ts"` empty. No unit tests in `billing/`. |
| 10. Dependencies | 4 | — | **4** | `@kvads/proto` + `@kvads/common-module` used via parseGRPCResponse ✓. No extra deps. `axios` not used here (billing-service uses it, not api-gateway). |
| 11. Configuration | 5 | — | **3** | Global Zod config schema (`src/common/configs/config.ts`) ✓. No billing-specific config file ❌. Webhook URL / NowPayments public key not env-driven. |
| 12. Architectural Patterns | 8 | — | **7** | `BillingService` is a clean passthrough to 4 gRPC clients via `parseGRPCResponse` ✓ (mirrors auth/cms post-PR #130 refactor pattern). Clients properly use `OnModuleInit` lifecycle ✓. `BillingModule` registers in `api-gateway/app.module.ts:11,36,57` ✓. **Missing**: per-method billing error mapping helper (analogous to `getBillingServiceError`) ❌. |
| 13. Documentation | 4 | — | **2** | `apps/backend/api-gateway/AGENTS.md` exists (rich) ✓. `docs/services/BILLING.md` exists (extensive spec) ✓. **No `apps/backend/api-gateway/src/billing/AGENTS.md`** ❌. No JSDoc on resolver methods ❌. |
| 14. Migration / BC | 6 | — | **6** | No breaking changes (simple wrapper around gRPC). `proto-exports.ts` cleanly re-exports from `@proto/billing/*.pb` ✓. |
| 15. CI & Quality Gates | 5 | — | **4** | `pnpm lint` clean ✓ (api-gateway included). `pnpm --filter @kvads/api-gateway build` clean ✓. **No e2e tests for billing** ❌. Lockfile sync ✓. |

---

## Sum

| | |
|---|---|
| **Claimed (PRODUCTION_READINESS.md)** | "WIP (per AGENTS.md)" — no score, no audit |
| **Honest audit total** | **45/100** |
| **§3 blocking TODO** | YES — T1-A: BillingResolver has zero auth |
| **T1 BLOCKERS count** | 4 (auth on resolver, HMAC on webhook, throttle, `@Body any`) |
| **Status per rubric** | **NOT production-ready** (≥85 required AND §3 clean AND T1 clean) |

Honest delta from "ready to ship":
- **−10 §9** (zero tests — biggest single gap)
- **−7 §5** (no HMAC + no IP whitelist on webhook)
- **−7 §6** (no input validation anywhere)
- **−7 §3** (BLOCKING — auth missing on every resolver mutation + webhook)
- **−4 §4** (no throttling on webhook/mutations)
- **−4 §7** (no kvads_billing_* metrics, plain Error → UNKNOWN)
- **−4 §8** (no swagger on webhook/resolver)
- **−2 §1** (`any` body type, no BillingUserPayload)
- **−2 §11** (no billing-specific config)
- **−2 §13** (no billing/AGENTS.md)
- **−1 §12** (no per-method billing helper)
- **−1 §15** (no e2e gating)

**Total deductions: −55 of 100 (1 baseline + 10 + 7 + 7 + 7 + 4 + 4 + 4 + 2 + 2 + 2 + 1 + 1 = 55).**

---

## Top 5 actionable gaps (ordered by impact)

1. **T1-A + T1-B + T1-C + T1-D — Auth + HMAC + Throttle.** Wire `@UseGuards(GqlAuthGuard, ApiKeyGuard, PermissionGuard)` + `@RequirePermission` on each `BillingResolver` mutation. Add HMAC verify via `NowPaymentsService.verifyWebhookSignature` (currently stubbed `return true`) with raw body + `x-nowpayments-signature` header. Add `@Body() body: NowPaymentsWebhookDto` (class-validator). Add `@Throttle({default: {limit: 30, ttl: 60_000}})` on webhook. Same pattern as auth/cms `BillingResolver` audit-closure (PR #85-#95, #107, #110). Without this, **any internet user can mark any invoice as Paid and create payouts**. Estimated: ~3-4h, single PR.

2. **§9 — Add e2e tests.** Even a smoke e2e suite (`tests/e2e/billing.e2e-spec.ts`) covering happy-path `getWallet → checkAndConsumeResource → lockEscrowFunds → releaseEscrowFunds` against docker compose would surface the spec/code drift. ~3-4h for first iteration, longer for full coverage.

3. **§12 architectural helper + §7 metrics.** Add `kvads_billing_operations_total` + `kvads_billing_operation_duration_seconds` counter/histogram (mirrors `kvads_auth_*` and `kvads_cms_*` patterns from PRs #114, #116). Add `BillingMetricsInterceptor`. ~2-3h.

4. **§13 billing/AGENTS.md + §8 swagger polish.** Create `apps/backend/api-gateway/src/billing/AGENTS.md` (30-80 lines). Add `@ApiTags('billing')` + `@ApiOperation` to webhook + resolvers. ~1-2h.

5. **§11 billing-specific config.** Add `src/billing/billing.config.ts` with Zod schema for `NOWPAYMENTS_PUBLIC_KEY`, `WEBHOOK_HMAC_SECRET`, billing feature flags. ~1h.

---

## Cross-cutting observations (shared with billing-service)

The api-gateway `billing/` domain is the proxy/wrapper for `apps/backend/billing-service/`. Many issues are SHARED across both layers (e.g., HMAC verify is partially in billing-service `verifyWebhookSignature` stub — the actual HMAC call would happen in api-gateway webhook controller, then forward to billing-service gRPC). Fix PRs must address BOTH layers.

| Concern | api-gateway side | billing-service side | Combined fix |
|---------|------------------|----------------------|--------------|
| HMAC verify | T1-B: webhook has no verify call | T1-3: `verifyWebhookSignature` returns `true` | Implement HMAC in api-gateway webhook controller, call billing-service `verifyWebhookSignature` (which needs to be implemented properly) |
| Idempotency | Not applicable (gateway is stateless) | T1-4: gRPC methods have no idempotency key | Add `Idempotency-Key` metadata handling to gRPC client wrappers in api-gateway, persist keys in `TransactionLedger` on billing-service |
| Financial precision | Already uses int64 cents in proto ✓ | T1-5: `PlanFeature.unitPriceCents: float64` in esdl | Gel migration on billing-service side |
| Auth on financial ops | T1-A: BillingResolver no guards | (n/a — billing-service has no resolver) | api-gateway side only |

---

## What I did NOT verify

- Whether `BillingModule` is actually loaded at runtime (depends on `app.module.ts` registration — verified via grep).
- Whether the `parseGRPCResponse` calls have any auth metadata propagation (inter-service auth is not currently implemented per the project's pattern).
- Whether `NowPaymentsWebhookController` is actually exposed publicly (depends on CORS + production deployment config).
- NowPayments HMAC spec (their actual signature header name + algorithm) — would need to look at NowPayments docs when implementing T1-B.

---

## Conclusion

billing-gateway is **NOT production-ready**. 4 Tier-1 blockers, 0/100 on §3 authorization, 0/10 on §9 testing. The proxy layer follows good patterns (`parseGRPCResponse`, clean DI) but lacks ALL auth/security treatments. The cross-cutting T1 surface (HMAC, idempotency, financial precision) must be addressed in BOTH api-gateway and billing-service layers.

**Recommended next step:** Open PRs in this order:
1. **#3a** — T1-6 cleanup on billing-service (delete Telegram secrets from config, add Zod schema) — smallest, opens door.
2. **#4a** — T1-A + T1-B + T1-C + T1-D on api-gateway (auth + HMAC + throttle) — biggest single risk reduction.
3. **#3b** — T1-5 on billing-service (int64 migration).
4. **#3c** — T1-4 on billing-service (idempotency).
5. **#4b** — §9 e2e tests + §12 helper + §7 metrics on api-gateway.
6. **#4c** — §13 AGENTS.md + §8 swagger + §11 config.

Estimated ~2-3 weeks focused work to reach 85/100 + T1 clean on BOTH layers.
