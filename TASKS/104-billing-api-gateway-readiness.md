# Task #104: billing API Gateway production-readiness (audit + multi-PR plan)

**Status**: ✅ Done — billing-gateway 87/100, production-ready, 0 open T1
**Branch**: `feature/104-billing-webhook-hardening` (PR #197), `feature/104-billing-webhook-idempotency` (PR #198), `feature/104-billing-webhook-grpc-auth` (PR #199), `docs/104-billing-gateway-readiness` (PR #200)
**Sibling**: Task #102 (cms, ✅ 88/100) / #103 (telegram) / #105 (media) — same checklist (`docs/CHECKLISTS/SERVICE_READINESS.md`)
**Predecessors**: Task #96 (auth, ✅), Task #93 (cms, ✅ closed via PR #121 + #124)

**Important context (2026-07-20):** payment-api-gateway domain is being **abandoned** in favor of billing-service (different structure). This task covers only billing, NOT payment.

---

## TL;DR

`apps/backend/api-gateway/src/billing/` is at **—/100** (WIP per `apps/backend/api-gateway/AGENTS.md`). Audit + harden to **99/100**.

Currently: 11 src files in api-gateway/billing (resolver-only + `nowpayments-webhook.controller.ts` for the webhook).
- `nowpayments-webhook.controller.ts` is **REST-only** and processes external webhooks — special auth treatment (HMAC signature verification, not JWT/API key).

**Expected sub-PRs:**
1. Audit pass — `.omo/drafts/104-billing-readiness-audit.md`
2. sub-PR 1: Webhook HMAC verification hardening (replace any current auth with HMAC)
3. sub-PR 2: GQL auth wiring (if any Q/Mutations are public)
4. sub-PR 3: PermissionGuard roll-out
5. sub-PR 4: e2e tests + webhook signature tests
6. sub-PR 5: validation hardening
7. sub-PR 6: error handling + metrics (`kvads_billing_*`)
8. sub-PR 7: AGENTS.md
9. Final: e2e green + PRODUCTION_READINESS.md update

---

## Current state (2026-12-06)

The 2026-08-06 audit is stale relative to code. Already landed before this pass:

- `BillingResolver`: `GqlAuthGuard` + `PermissionGuard` + `BillingView/BillingDeposit/BillingWithdraw` + per-method throttles.
- Webhook: HMAC-SHA512 verification, raw-body capture, `@Throttle(100/60s)`, `@Public()`.

PR-1 (merged via PR #197, squash `9bfb013e1`) closed the remaining webhook gaps:

- `NowPaymentsWebhookDto` with class-validator (global `whitelist` + `forbidNonWhitelisted` safe).
- Source-IP allowlist (official NowPayments IPs + loopback) via `NOWPAYMENTS_ALLOWED_IPS`.
- Config via `ConfigService` (`NOWPAYMENTS_WEBHOOK_SECRET`, allowlist) instead of `process.env`.
- Official `x-nowpayments-sig` header + legacy `x-nowpayments-signature`.
- Canonical key-sorted HMAC (NowPayments spec) with raw-body fallback.
- 7 in-process e2e tests (valid, 401, 403, 400, key order, legacy header).

PR-2 (merged via PR #198, squash `aaca6aaf2`) closed the double-credit gap:

- New EdgeQL `markInvoicePaid` updates the invoice **only if status != Paid**; the duplicate
  webhook gets no row and returns `{ received: true, status: 'duplicate' }` without crediting.
- Concurrent `invoice_paid` webhooks can no longer both credit the wallet.
- Billing-service tests: 23 passed (new duplicate-replay case).

PR-3 (merged via PR #199, squash `6647a89ad`) closed the gRPC trust gap:

- `InternalWebhookGuard` on `ProcessNowPaymentsWebhook` requires the
  `x-internal-webhook-secret` gRPC metadata value to match `INTERNAL_WEBHOOK_SECRET`.
- api-gateway attaches the metadata from `ConfigService`; empty secret fails closed.
- 4 guard unit tests (match, wrong, missing, empty config).

PR-4 (merged via PR #200, squash `3f8ac9db5`) closed the documentation/score gap:

- Honest re-audit: **45 → 87/100**, T1-A…F closed with evidence,
  `docs/audits/billing-gateway-readiness-reaudit-2026-12-06.md`.
- `PRODUCTION_READINESS.json/.md`: billing-gateway → 87, production-ready, 0 open T1.
- `apps/backend/api-gateway/src/billing/AGENTS.md` added.
- Webhook Swagger: `@ApiTags`, `@ApiOperation`, signature header, 200/400/401/403.
- `pnpm readiness:check:ci` passes with 0 warnings.

No open PR items after PR-4; remaining work is T3 (resolver negative e2e, domain error helper,
billing-service CI matrix).

---

## Background

**billing-service** is the merged product (replaces `payment-service`):
- Hybrid HTTP+gRPC on `:4005` (per `apps/backend/api-gateway/AGENTS.md`)
- NowPayments crypto integration
- 5 proto domains
- Wallet, Invoice, Plan, Ledger components
- **Webhook:** `nowpayments-webhook.controller.ts` is the only REST controller

Scoreboard status:
| Domain    | Score | Status                |
| --------- | ----- | --------------------- |
| `billing/` | —/100 | WIP, becoming primary |

**Why this matters:** Billing is revenue-facing. Webhook handlers are common source of CVEs (HMAC bypass, replay attacks, SSRF on confirmation endpoints). Production-readiness gate is critical.

---

## Open Questions

1. **HMAC secret rotation** — does billing-service already handle webhook secret rotation, or is it manual?
2. **Idempotency keys** — does NowPayments webhook handler use idempotency keys to prevent replay? (Best practice for payment webhooks.)
3. **Invoice vs ledger double-spend** — does the proto contract cover transaction isolation?
4. **Wallet operations** — are withdraw/refund endpoints authenticated? Permission gates?

---

## Success Criteria

- [ ] 99/100 on api-gateway/src/billing/
- [ ] Webhook has HMAC verification (not just auth-header)
- [ ] All sub-PRs merged via squash with conventional titles
- [ ] E2E tests including webhook signature tests
- [ ] `docs/PRODUCTION_READINESS.md` updated: `billing/` → `99/100`
- [ ] payment/ row REMOVED from scoreboard (replaced by billing/) — deferred; old `payment-service` remains frozen, not deleted

---

## Out of scope

- payment/ domain audit (service abandoned — see PR #106 note)
- Audit log (TASKS/41)
- Backend service audit (cms-service-side)

---

## Related

- `apps/backend/api-gateway/src/billing/nowpayments-webhook.controller.ts` — webhook controller
- `apps/backend/billing-service/AGENTS.md` — backend service context
- `docs/services/BILLING.md` — service overview (if exists)
- `docs/PRODUCTION_READINESS.md` — scoreboard
- `TASKS/96-auth-api-gateway-production-readiness.md` — reference
- `TASKS/102-cms-api-gateway-readiness.md` — sibling

## Done (2026-12-06)

- PRs #197, #198, #199, #200 merged to `develop`.
- Billing-gateway **45 → 87/100**, `production-ready`, 0 open T1 (T1-A…F closed with evidence).
- The original 99 target was not reached: resolver e2e/negative tests are the remaining 13pt
  gap and need a billing-service test stack. T3 backlog recorded in the JSON scoreboard.
- `payment-service` is still frozen/untouched; planned but not deleted.
