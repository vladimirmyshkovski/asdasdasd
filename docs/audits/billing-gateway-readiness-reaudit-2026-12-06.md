# Billing Gateway Readiness Re-Audit — 2026-12-06

> **Follow-up to:** [`billing-gateway-honest-audit-2026-08-06.md`](billing-gateway-honest-audit-2026-08-06.md)
>
> **Scope:** `apps/backend/api-gateway/src/billing/`
> **Task:** #104 (PR-4)
> **Method:** same 15-section rubric as the original audit. No inflation — the original
> 45/100 is now 87/100; missing resolver e2e is still scored as a gap.

## TL;DR

| | 2026-08-06 | **2026-12-06** |
|---|---:|---:|
| Score | 45 | **87** |
| T1 open | 4 | **0** |
| Status | not-production-ready | **production-ready** (≥85 + T1 clean) |

The original audit's four blockers are closed, plus two new blockers found while hardening
the webhook (replay/double-credit and unauthenticated internal gRPC).

## T1 closure

| ID | Status | Evidence |
|---|---|---|
| T1-A — resolver unauthenticated | ✅ CLOSED | `BillingResolver`: `GqlAuthGuard` + `PermissionGuard` on every query/mutation; permissions `BillingView`/`BillingDeposit`/`BillingWithdraw`. |
| T1-B — webhook no HMAC/IP/throttle | ✅ CLOSED | HMAC-SHA512 + source-IP allowlist + `@Throttle(100/60s)` + DTO. PR #197. |
| T1-C — no per-endpoint throttle | ✅ CLOSED | Per-method `@Throttle` on all resolver methods + webhook. |
| T1-D — `@Body() body: any` | ✅ CLOSED | `NowPaymentsWebhookDto` with class-validator; global `whitelist` + `forbidNonWhitelisted`. PR #197. |
| T1-E — replay double-credit | ✅ CLOSED | Atomic `markInvoicePaid` (`status != Paid`); duplicate returns `duplicate` without credit. PR #198. |
| T1-F — unauthenticated gRPC webhook | ✅ CLOSED | `InternalWebhookGuard` checks `x-internal-webhook-secret`; gateway attaches it from `ConfigService`. PR #199. |

## §1-15 score

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Type Safety | 8 | 7 | Webhook `unknown`/`any` removed; DTO + proto types. −1: `as unknown as` metadata bridge in `invoice.client.ts`; resolver args are raw scalars. |
| 2 | HTTP Infrastructure | 6 | 5 | Global ValidationPipe + correlation id + `parseGRPCResponse`. −1: no `getBillingServiceError()` helper. |
| 3 | Authorization | 12 | 12 | Resolver guards + permissions; webhook HMAC + IP allowlist; internal gRPC secret. |
| 4 | Rate Limiting | 5 | 5 | Per-method throttles on all resolver operations and webhook; global 100/60s. |
| 5 | Security Headers | 6 | 6 | helmet/CORS/body limit global; HMAC + IP allowlist on webhook. |
| 6 | Input Validation | 8 | 6 | Full webhook DTO; money as int64. −2: GQL scalar args have no DTO/class-validator layer. |
| 7 | Error Handling | 7 | 6 | AllExceptionsFilter + correlationId + `kvads_billing_*` metrics. −1: no domain error mapper. |
| 8 | API Documentation | 6 | 6 | Webhook: `@ApiTags`, `@ApiOperation`, `@ApiHeader`, 200/400/401/403 responses; GQL schema from models. |
| 9 | Testing | 10 | 4 | 7 webhook cases (valid/401/403/400/key-order/legacy). −6: no resolver e2e, permission/validation/auth negative tests. |
| 10 | Dependencies | 4 | 4 | No duplicate deps; `@kvads/proto` + `@kvads/common-module` reused. |
| 11 | Configuration | 5 | 5 | Zod `billing` config: webhook secret, IP allowlist, internal secret; secure defaults (empty = reject). |
| 12 | Architectural Patterns | 8 | 7 | Thin `BillingService` passthrough; clients use `OnModuleInit` + `parseGRPCResponse`. −1: no domain helper. |
| 13 | Documentation | 4 | 4 | `billing/AGENTS.md` added; `docs/services/BILLING.md` exists. |
| 14 | Migration / BC | 6 | 6 | No breaking API change; proxy namespace unchanged. |
| 15 | CI & Quality Gates | 5 | 4 | Gateway lint/build/e2e green (PRs #197–#199). −1: billing-service itself is not in the CI build matrix (generated `edgeql/` is gitignored). |
| | **Total** | **100** | **87** | |

## Remaining (T3, not blocking)

- Resolver e2e + permission/validation/auth negative tests (§9).
- `getBillingServiceError()` domain helper (§2/§12).
- Add billing-service to CI (requires generating `edgeql` in pipeline) (§15).
- Optional: request-id propagation test through the webhook path.

## Addendum — billing-service CI (#168 / PR #210)

- billing-service generated `edgeql/` + `app.interfaces.ts` committed; Dockerfile filters fixed
  and protoc/workspace builds added.
- The Docker image now builds in the PR matrix; Quality Gate runs billing tests. §15 4 → 5.
- The first build exposed a real bug: `getIdempotencyKey` returns an object, but the provider
  read `result[0]` (always undefined) — idempotency cache was silently disabled. Fixed.
- Billing-gateway score **87 → 88**.

## Addendum — resolver e2e (TASKS/174 / PR #216)

- `test/billing/billing-resolver.e2e-spec.ts` boots a real Nest GraphQL app with the
  real `GqlAuthGuard` and `PermissionGuard`; wallet/ledger/plan/invoice gRPC clients
  are mocked. 26 tests:
  - 401: all 7 operations without a token, invalid token, expired token;
  - 403: all 7 operations with a role lacking `Billing*`, plus
    `BillingDeposit`-without-`BillingWithdraw` on `releaseEscrowFunds`;
  - GraphQL validation: missing required argument, non-integer `Int`;
  - happy paths for all 7 operations, asserting the exact gRPC payload.
- §9 4 → 9 (−1 for the remaining full-stack test), total **88 → 93**.
- The remaining full-stack gateway→billing test is blocked on a real Gel Auth
  client token: `GqlAuthGuard` calls auth-service `getCurrentAccount`, which
  resolves `ext::auth::ClientTokenIdentity`; the REST `signAs()` JWT helper is
  not accepted by that global.
- Runtime wiring found while preparing the full-stack test: billing-service
  imported the bare `GelModule` (no providers) and api-gateway ignored
  `BILLING_SERVICE_URL`. Both fixed in the same PR (see billing-service
  addendum).

## Verification

```bash
pnpm readiness:check:ci
pnpm --filter @kvads/api-gateway lint
pnpm --filter @kvads/api-gateway build
pnpm --filter @kvads/api-gateway test:e2e --testPathPattern nowpayments
pnpm --filter @kvads/billing-service test
pnpm --filter @kvads/billing-service test:e2e
```
