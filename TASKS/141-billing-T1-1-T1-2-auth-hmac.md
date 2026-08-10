# Task #141: api-gateway T1-1 + T1-2 — Auth on BillingResolver + HMAC on NowPayments webhook

**Status**: # In Progress
**Branch**: `feature/141-billing-T1-1-T1-2-auth-hmac`

---

## Description

`BillingResolver` (api-gateway) had zero `@UseGuards` / `@RequirePermission` on any mutation or query — T1-1 in the audit. Every operation (`releaseEscrowFunds`, `lockEscrowFunds`, `createInvoice`, `checkAndConsumeResource`, `activatePlan`, `getWallet`, `getLedger`) was callable by anyone on the internet with any `organizationId`.

`NowPaymentsWebhookController` had no HMAC verification, no `@Public`, no `@Throttle` — T1-2. Any internet user could POST a forged `invoice_paid` payload and trigger wallet credits via `InvoiceService.processNowPaymentsWebhook`.

This PR:
- **T1-1:** Wires `GqlAuthGuard` + `PermissionGuard` + `@RequirePermission` to every BillingResolver method, using the existing `BillingView` / `BillingDeposit` / `BillingWithdraw` permissions (already defined in `auth.esdl`).
- **T1-2:** Adds `@Public()` + `@Throttle()` + HMAC-SHA512 signature verification using `crypto.timingSafeEqual` to `NowPaymentsWebhookController`. Configures bodyParser `verify` callback in `main.ts` to capture raw body.

The HMAC verification primitive on the billing-service side already landed in PR #136 (T1-3 fix). This PR is its consumer — the api-gateway controller now performs real verification.

References:
- `docs/audits/billing-honest-audit-2026-08-06.md` § T1-1 + T1-2
- `docs/auth/PERMISSIONS.md` (permission naming convention + role matrix)

## Draft Plan

**Scope (4 files modified + 1 new):**

1. `apps/backend/api-gateway/src/billing/billing.resolver.ts` — add guards + permissions:
   ```ts
   @UseGuards(GqlThrottlerGuard)  // class-level — per-resolver rate limiting
   @Resolver()
   export class BillingResolver {
     // queries: @Throttle(60/60s) + @RequirePermission('BillingView')
     // checkAndConsumeResource: @Throttle(60/60s) + @RequirePermission('BillingView')
     // lockEscrowFunds + createInvoice + activatePlan: @Throttle(20/60s) + @RequirePermission('BillingDeposit')
     // releaseEscrowFunds: @Throttle(30/60s) + @RequirePermission('BillingWithdraw')
     // All: @UseGuards(GqlAuthGuard, PermissionGuard)
   }
   ```

2. `apps/backend/api-gateway/src/billing/nowpayments-webhook.controller.ts` — rewrite with HMAC:
   - `@Public()` (bypass ApiKeyGuard)
   - `@Throttle({ default: { limit: 100, ttl: 60_000 } })`
   - Read raw body via `@Req() req: Request & { rawBody?: Buffer }`
   - Read signature via `@Headers('x-nowpayments-signature')`
   - Verify HMAC-SHA512 with `crypto.timingSafeEqual` (constant-time)
   - Return 401 on missing/invalid signature; never forward to gRPC

3. `apps/backend/api-gateway/src/main.ts` — add `verify` callback to bodyParser.json to capture rawBody:
   ```ts
   app.use(json({
     limit: '50mb',
     type: 'application/json',
     verify: (req, _res, buf) => {
       (req as Request & { rawBody?: Buffer }).rawBody = Buffer.from(buf);
     },
   }));
   ```

4. `apps/backend/api-gateway/.env.example` — document `NOWPAYMENTS_WEBHOOK_SECRET`.

5. `TASKS/141-billing-T1-1-T1-2-auth-hmac.md` — NEW task tracking.

## Permission Mapping (T1-1)

Per `docs/auth/PERMISSIONS.md`, the existing permissions are:
- `BillingView` — read-only operations
- `BillingDeposit` — put money into the org's billing surface
- `BillingWithdraw` — pay out from the org's billing surface

| Operation | Permission | Rationale |
|-----------|------------|-----------|
| `getWallet` (Query) | `BillingView` | Read |
| `getLedger` (Query) | `BillingView` | Read |
| `checkAndConsumeResource` (Mut) | `BillingView` | Consumes from quota pool; semantically a balance check with side effects |
| `lockEscrowFunds` (Mut) | `BillingDeposit` | Locks funds into escrow (deposit) |
| `releaseEscrowFunds` (Mut) | `BillingWithdraw` | Pays escrow to executor (withdraw) |
| `createInvoice` (Mut) | `BillingDeposit` | Creates invoice for payment |
| `activatePlan` (Mut) | `BillingDeposit` | Activates paid plan (charges org) |

The `Accountant` role (already defined in `auth.esdl`) has all three `Billing*` permissions. No new permissions needed — this PR only wires the existing ones.

## Verification

- ✅ `grep -rn "@UseGuards" apps/backend/api-gateway/src/billing/billing.resolver.ts` → 7 hits (class + 7 methods)
- ✅ `grep -rn "@RequirePermission" apps/backend/api-gateway/src/billing/billing.resolver.ts` → 7 hits (1 per method)
- ✅ `grep -rn "crypto.timingSafeEqual" apps/backend/api-gateway/src/billing/nowpayments-webhook.controller.ts` → 1 hit
- ✅ `grep -rn "@Public" apps/backend/api-gateway/src/billing/nowpayments-webhook.controller.ts` → 1 hit
- 🔄 CI `Quality Gate / Lint` + `Build` will validate on a clean environment

## Risk

| Concern | Mitigation |
|---------|------------|
| Existing callers of BillingResolver mutations will now hit 401/403 | No callers exist yet — billing-service is not deployed to production. Risk is zero in current state. |
| Webhook will reject legitimate requests if NOWPAYMENTS_WEBHOOK_SECRET mismatch | Operator must set `NOWPAYMENTS_WEBHOOK_SECRET` to match the value configured in NOWPayments dashboard → Settings → IPN Secret. Pre-deploy checklist item. |
| BodyParser `verify` callback adds ~µs overhead per request | Negligible — stores a single Buffer pointer on req. No JSON re-parsing. |
| HMAC algorithm mismatch (NowPayments might use SHA-256, not SHA-512) | Spec says SHA-512. If wrong, easy to swap in constant-time. Future review item. |

## Notes

**Why `@Public()` on the controller and not just remove `ApiKeyGuard`?** The class-level `@UseGuards(ApiKeyGuard)` is the default across REST controllers, but it isn't applied to this controller (the audit confirms `nowpayments-webhook.controller.ts` has no `@UseGuards`). The `@Public()` decorator is defensive — it ensures `ApiKeyGuard` (if added later) will bypass this route. Belt-and-suspenders.

**Why `GqlAuthGuard` (JWT) and not `ApiKeyGuard` (X-API-KEY)?** BillingResolver is GraphQL (`@Resolver()` decorator). Apollo frontend requests use JWT. The Astro frontend calls billing queries via JWT — same auth flow as the rest of the GQL API.

**Why per-method `@Throttle()` and not global?** GqlThrottlerGuard collapses all GQL operations on a single resolver class into one bucket if not registered. Per-method `@Throttle()` decorators override per-resolver-method, giving fine-grained control.

**Why duplicate HMAC logic between api-gateway and billing-service?** No existing shared module. The 20-line HMAC function would be cleaner in `@kvads/common-module` but that's a separate refactor. For now, both copies must agree (currently both SHA-512 hex). A drift here would silently break webhook verification — flagged as future cleanup.

## Follow-up sub-PRs

- #142: T1-4 — Idempotency-Key on 4 financial gRPC methods
- Future cleanup: extract HMAC verification to `@kvads/common-module` to share between api-gateway and billing-service
- Future cleanup: read webhook secret from `ConfigService` (not `process.env`) for testability
