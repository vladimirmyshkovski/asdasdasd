# 144 — billing-service §9 e2e tests

Closes the §9 audit gap (zero tests) for billing-service. Same in-process
NestJS Testing pattern used by api-gateway (§9 = 137 → 140 baseline via
PR #134, 127 → 137 via PR #121). 4 test suites, 22 tests, all passing.

## Scope

In-process tests (no real Gel required) via `@nestjs/testing` + mocked
DB providers. The `BillingPeriod` enum + `BillingPlan.period` migration
from PR #139 is exercised end-to-end via `activatePlan` with mock plans
that return `period: 'Monthly' | 'Yearly'` and `features: [...]`.

### Coverage (22 tests)

| Suite | What's covered |
|---|---|
| `wallet.e2e-spec.ts` | `getWallet` (entries + empty), `checkAndConsumeResource` (deny no-wallet, allow sufficient, deny insufficient, idempotency cache hit), `lockEscrowFunds` (lock + reduce balance, service-level TODO re insufficient funds), `createTask` for escrow |
| `ledger.e2e-spec.ts` | `getLedger` (date-range filtering, empty org) |
| `invoice.e2e-spec.ts` | `createInvoice` (NowPayments create + idempotency cache miss write), `createInvoice` idempotency replay (no double-call), `processNowPaymentsWebhook` for `invoice_paid` (wallet credit + ledger entry — **§12 Bug 1 verification**), `invoice_paid` wallet creation when missing, `invoice_waiting` / `invoice_cancelled` do NOT credit, missing `invoiceId` graceful return |
| `plan.e2e-spec.ts` | `activatePlan` reads `plan.features` + `plan.period` (Monthly → 30d, Yearly → 365d — **§12 Bug 2 verification**), wallet plan link update, plan-not-found throw, empty features |

### Test infrastructure

- `test/jest.config.js` — Jest 27 config with ts-jest, moduleNameMapper for
  `@kvads/*` workspace modules + `@edgeql/queries` stub
- `test/tsconfig.test.json` — extends tsconfig with paths for the test run
  (modules resolved via `lib/index.d.ts` since modules ship pre-built)
- `test/jest.setup.js` — dumps env to /tmp for debugging (env vars
  carried via package.json `test:e2e` script — Node Zod config requires
  `NOWPAYMENTS_API_KEY`, `POSTHOG_API_KEY`, `NOVU_API_KEY` etc.)
- `test/helpers/test-app.ts` — exports `bootstrapBillingTestApp()` for
  plain compile + `buildBillingTestModule()` for tests that need
  additional provider overrides (e.g. `NowPaymentsService`)
- `test/helpers/edgeql-queries-stub.ts` — stub for `@edgeql/queries`
  (real client requires running Gel instance via `pnpm generate:edgeql`)
- `package.json test:e2e` updated: env-prefixed shell command + jest
  config path (was `jest-e2e.json` — file did not exist)

## Out of scope (intentional)

- Real Gel integration tests — requires `pnpm generate:edgeql` + running
  Gel instance. CI infra/test stack doesn't include billing-service yet
  (see `infra/test/docker-compose.yml` — only auth, cms, api-gateway).
  Deferred: add billing-service to `infra/test/docker-compose.yml` in a
  separate task so e2e can run against real Gel.
- `lockEscrowFunds` insufficient-funds rejection — the service currently
  returns `locked: true` even when wallet has insufficient funds. Known
  service-level TODO; documented in test comment. Separate concern from
  §9 test coverage.

## Audit reference

- `docs/audits/billing-honest-audit-2026-08-06.md` §9 (zero tests, -10pt)
- `docs/PRODUCTION_READINESS.json` → `domains.billing-service.t3_backlog`
  §9 entry: +10pt on first PR with comprehensive e2e tests

## Scoreboard projection

§9: 0 → 10pt → billing-service 70 → 80/100.

Still below 85 threshold; remaining T3 backlog (§7 metrics +4pt, §8 swagger +4pt, §11 config +2pt, §13 AGENTS.md +2pt, §12 dead code ~+5pt) closes the gap in subsequent PRs.
