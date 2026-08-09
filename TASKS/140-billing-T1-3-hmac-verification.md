# Task #140: billing-service T1-3 — Real HMAC `verifyWebhookSignature`

**Status**: # In Progress
**Branch**: `feature/140-billing-T1-3-hmac-verification`

---

## Description

`NowPaymentsService.verifyWebhookSignature` is a stub: `(_payload, _signature): boolean { return true; }`. The audit (T1-3) flagged this as CRITICAL because any incoming webhook payload is auto-trusted, so an attacker can craft any `invoice_paid` event and trigger wallet credits via `InvoiceService.processNowPaymentsWebhook`.

Implement real HMAC-SHA512 verification using `NOWPAYMENTS_WEBHOOK_SECRET` env var and constant-time comparison. Replace the `return true` stub with a function that:
1. Returns `false` if signature or secret is missing
2. Recomputes `HMAC-SHA512(payload, IPN_SECRET)` hex digest
3. Compares using `crypto.timingSafeEqual` (prevents timing attacks)
4. Returns `false` on any parsing/length mismatch (never throws)

The function is still dead code after this PR — wiring it into the api-gateway webhook controller is part of #141 (T1-1 + T1-2, auth + HMAC on api-gateway).

Reference: `docs/audits/billing-honest-audit-2026-08-06.md` § T1-3.

## Draft Plan

**Scope (3 files modified + 1 new):**

1. `apps/backend/billing-service/src/nowpayments/nowpayments.service.ts` — replace stub with real HMAC:
   ```ts
   verifyWebhookSignature(payload: string, signature: string): boolean {
     if (!signature || !this.webhookSecret) return false;
     const expectedHex = crypto
       .createHmac('sha512', this.webhookSecret)
       .update(payload, 'utf8')
       .digest('hex');
     const sigBuffer = Buffer.from(signature, 'hex');
     const expBuffer = Buffer.from(expectedHex, 'hex');
     if (sigBuffer.length !== expBuffer.length) return false;
     return crypto.timingSafeEqual(sigBuffer, expBuffer);
   }
   ```
   Plus: add `crypto` import + `webhookSecret` field initialized from `config.nowPayments.webhookSecret`.

2. `apps/backend/billing-service/src/common/configs/config.ts` — add `webhookSecret: z.string().min(1, 'NOWPAYMENTS_WEBHOOK_SECRET is required')` to `nowPayments` schema + `process.env.NOWPAYMENTS_WEBHOOK_SECRET` in raw config. App fails fast on startup if missing (consistent with T1-6 pattern).

3. `apps/backend/billing-service/.env.example` — document `NOWPAYMENTS_WEBHOOK_SECRET`.

4. `TASKS/140-billing-T1-3-hmac-verification.md` — NEW task tracking.

**Why this is safe:**

| Concern | Answer |
|---------|--------|
| Behavior change? | The function previously returned `true` (always accepted). Now it returns `false` unless signature matches. Since no caller currently invokes the function, **no behavior change observable today**. The function becomes safe to wire into the webhook flow in #141. |
| Build/Lint impact | `crypto` is a Node built-in — no new dep. |
| Backward compat | Existing deployments will crash on startup if `NOWPAYMENTS_WEBHOOK_SECRET` is unset. Operator must set it before deploying. |

**Verification:**

- `pnpm --filter @kvads/billing-service build` clean (CI will validate)
- `grep -rn "return true" apps/backend/billing-service/src/nowpayments/` → 0 hits
- `grep -rn "TODO.*HMAC" apps/backend/billing-service/src/nowpayments/` → 0 hits
- `crypto.timingSafeEqual` is used (not `===`)

**Risk:** Zero at the function level (it's dead code). Non-zero at the deploy level — operators must set `NOWPAYMENTS_WEBHOOK_SECRET` or app won't start.

## Notes

**Built-in `crypto` only** — no external dep. Spec from `.omo/plans/billing-service-dto-seeds-guards.md:217` mandates this.

**HMAC-SHA512 (not SHA-256)** — NowPayments IPN spec uses SHA-512. The exact algorithm should be verified against NOWPayments docs in a future review; SHA-512 is what their `IPN_SECRET` examples compute.

**Hex format for digest** — NowPayments sends the signature as a hex string in `x-nowpayments-signature`. The `Buffer.from(sig, 'hex')` will throw if signature is malformed (e.g. odd length, non-hex chars). Wrapped in try/catch → return false.

**T1-2 (api-gateway webhook signature verification) is NOT in this PR.** It's #141. After #140 merges, the api-gateway webhook controller can either (a) duplicate the HMAC logic or (b) call this gRPC method (requires adding `nowpayments.proto`). Decision deferred to #141.

**Follow-up sub-PRs:**

- #141: T1-1 + T1-2 — Auth + HMAC verification in api-gateway `BillingResolver` + `NowPaymentsWebhookController`
- #142: T1-4 — Idempotency-Key on 4 financial gRPC methods
