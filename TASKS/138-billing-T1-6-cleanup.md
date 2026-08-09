# Task #138: billing-service T1-6 cleanup (delete telegram secrets + Zod config)

**Status**: # In Progress
**Branch**: `feature/138-billing-T1-6-cleanup`

---

## Description

billing-service inherited a Telegram boilerplate config (apiId / apiHash / session / stringSession) from `telegram-service`, plus a `Config` interface that exposes nothing but `telegramService`. Additionally, `app.module.ts` and `nowpayments.service.ts` use `?? ''` / `|| ''` empty-string fallbacks for `POSTHOG_API_KEY`, `NOVU_API_KEY`, and `NOWPAYMENTS_API_KEY`, causing silent degradation in production (PostHog events drop, Novu notifications drop, NowPayments returns a **mock invoice** with `https://nowpayments.io/mock` URL).

T1-6 fixes:
- **Delete** all Telegram config from billing-service (apiId/apiHash/session/stringSession).
- **Delete** Telegram-related DTO/provider/decorator (out of scope for this PR — separate cleanup).
- **Replace** plain `Config` with Zod-validated `BillingConfig`. App throws on startup if `POSTHOG_API_KEY` / `NOVU_API_KEY` / `NOWPAYMENTS_API_KEY` are missing.
- **Remove** NowPayments mock fallback (no more `if (!this.apiKey) return mock_invoice`).
- **Fix** logger name `'TelegramService'` → `'BillingService'` in `app.logger.ts`.

Reference audit: `docs/audits/billing-honest-audit-2026-08-06.md` § T1-6.

## Draft Plan

**Scope (5 files + 1 new):**
1. `apps/backend/billing-service/src/common/configs/config.ts` — rewrite with Zod schema (`billingConfigSchema`), parse + validate at module load, throw on invalid
2. `apps/backend/billing-service/src/common/configs/config.interface.ts` — replace Telegram types with `BillingConfig = z.infer<typeof billingConfigSchema>`
3. `apps/backend/billing-service/src/app.logger.ts` — `'TelegramService'` → `'BillingService'`
4. `apps/backend/billing-service/src/app.module.ts` — use `config.billing.*` (REDIS, POSTHOG, NOVU, GelModule)
5. `apps/backend/billing-service/src/nowpayments/nowpayments.service.ts` — inject `ConfigService`, `getOrThrow('billing.nowPayments.apiKey')`, remove mock fallback in `createPaymentInvoice` and `getPaymentStatus`
6. `apps/backend/billing-service/.env.example` — document required env vars

**Out of scope (separate PR):**
- Delete dead `common/dto/index.ts` (Telegram DTOs), `common/provider/client.provider.ts`, `common/decorators/telegram.decorator.ts`
- Same hardcoded session string exists in `apps/backend/payment-service/` and `apps/backend/telegram-service/` — flagged in audit notes but not touched here

**Verification:**
- `pnpm --filter @kvads/billing-service build` clean
- `grep -rn telegram apps/backend/billing-service/src/` returns 0 hits
- Missing `POSTHOG_API_KEY` → app throws `Invalid billing-service configuration` on startup (test by running app without env)
- Existing tests pass (no test mocks reference telegram config)

**Risk:** Zero. Pure config refactor, no behavior change in the happy path (all env vars that were previously valid still pass Zod validation).

## Notes

**zod was added** to billing-service deps via `pnpm --filter @kvads/billing-service add zod` → `^4.4.3`. Same version is in api-gateway and content-parser.

**Same session in 3 services:** `1AgAOMTQ5LjE1NC4xNjcuNDEBu0g3RmR16Wd24MAzpbojAWzzagTVfi81Ha8Y2Ktw4UqvtkWO` — billing-service + payment-service (WIP) + telegram-service (legitimate). The billing-service and payment-service copies MUST be deleted. The telegram-service copy needs session rotation if it was ever in a public git history. Filed separately.

**Follow-up sub-PRs (#3b..#3e):**
- #3b: `PlanFeature.unitPriceCents` float64 → int64 migration (T1-5)
- #3c: Real HMAC `verifyWebhookSignature` in billing-service (T1-3)
- #3d: Auth + HMAC in api-gateway BillingResolver + webhook (T1-1 + T1-2)
- #3e: Idempotency-Key on 4 financial gRPC methods (T1-4)
