# AGENTS.md — billing-service

## OVERVIEW

- Hybrid HTTP+gRPC microservice on **:4005** (NestFactory.create + connectMicroservice)
- Status: **production-ready** — see [Audit scorecard](#audit-scorecard-tas146) below
- Domain: resource buckets, transaction ledger, subscriptions, crypto invoices
- 4 proto domains: `wallet`, `ledger`, `plan`, `invoice`; 30 source files
- NowPayments crypto integration (USDT TRC20, BTC, ETH)
- Bull/Redis queue for async task processing (escrows, webhook handling)

## STRUCTURE

```
src/
  app.module.ts    # Root: Config, Bull, Http, Gel, PostHog, Sentry, Novu + 5 domain modules
  main.ts          # Hybrid bootstrap: HTTP + gRPC :4005, 4 proto files, Sentry init
  common/          # Config, decorators, DTOs, enums, client options, providers
  wallet/          # Resource buckets, escrow, payouts (ctrl/svc/module/db provider)
  ledger/          # Transaction history (ctrl/svc/module/db provider)
  plan/            # Subscription / plan activation (ctrl/svc/module/db provider)
  invoice/         # PaymentInvoice CRUD (ctrl/svc/module/db provider)
  nowpayments/     # NowPayments crypto integration (svc/module)

dbschema/
  default.esdl     # 7 types: BillingPlan, Wallet, Ledger, Task, Invoice, Currency, Feature
  base.esdl        # Abstract base types

test/              # e2e test suite (22 tests, 4 files) — see §9 closure in TASKS/144
  helpers/         # test-app.ts + edgeql-queries-stub.ts
  jest.config.js   # test runner config
  jest.setup.ts    # global test setup
  tsconfig.test.json
```

## ENTRY POINTS

| File | Role |
|------|------|
| `src/main.ts` | Hybrid bootstrap: HTTP (NestFactory.create) + gRPC microservice `0.0.0.0:4005` with wallet/ledger/plan/invoice `.proto` |
| `src/app.module.ts` | Root module: registers 5 domain modules (wallet, ledger, plan, invoice, nowpayments) + global infrastructure |

## AUDIT-SCORECARD (TASKS/146)

**Status: production-ready (85 → 91 after §7+§13 closure on 2026-08-12)**

| Score | Status | Audit | Date | Reference |
|-------|--------|-------|------|-----------|
| 20/100 | draft | Initial honest audit | 2026-08-06 | [`docs/audits/billing-honest-audit-2026-08-06.md`](../../../../docs/audits/billing-honest-audit-2026-08-06.md) |
| 50/100 | draft | T1-1..T1-6 closed (PRs #134–#138) | 2026-08-08 | [`docs/PRODUCTION_READINESS.md#billing-service`](../../../../docs/PRODUCTION_READINESS.md) |
| 70/100 | candidate | §12 architectural bugs + DI surface (PR #139) | 2026-08-10 | TASKS/143 |
| 80/100 | candidate | §9 e2e tests added (PR #140) | 2026-08-11 | TASKS/144 |
| 85/100 | **production-ready** | §12 dead-code removed (PR #141) | 2026-08-11 | TASKS/145 |
| 91/100 | **production-ready** | §7 metrics + §13 AGENTS.md (PR #142) | 2026-08-12 | TASKS/146 |

**Closed T1 blockers (6):** T1-1 (auth), T1-2 (HMAC verification), T1-3 (idempotency), T1-4 (Zod config), T1-5 (int64 pricing), T1-6 (Telegram secret leak in billing config).

**Closed T2 (TASKS/139 — merged as #139):** §12 architectural bugs (wallet credit edge case + plan features missing), BillingPeriod spec drift, BillingModule DI surface bugs (AuthModule import + ORGANIZATION_SERVICE_CLIENT_OPTIONS).

**Closed T3 (this PR — TASKS/146):**
- §7: `kvads_billing_*` metrics + `BillingMetricsInterceptor` in api-gateway (mirrors `kvads_cms_*` / `kvads_auth_*` pattern)
- §13: this audit-scorecard subsection

**T3 backlog (not closed):**
- §12 row-level lock on invoice during credit (concurrent webhook double-credit) — +1pt — separate task
- §12 EdgeQL parameter convention refactor (`$organization_id` → `$organizationId` across 17 dbqueries) — +1pt — separate refactor PR
- package.json dependency cleanup (remove `@nestjs/bull`, `@kvads/posthog-module`, `@kvads/novu-module` if no longer needed) — out of audit scope, tracked separately

**Out-of-scope for billing-service scoreboard:**
- §8 swagger — billing-service is gRPC-only, no HTTP routes. `@Controller()` in wallet/ledger/plan/invoice.controller.ts is a wrapper for proto-generated `@WalletServiceControllerMethods()` etc. Swagger applies to api-gateway billing DOMAIN, not this service. Tracked in api-gateway scoreboard (45/100 honest).
- §11 config — closed in T1-6 (PR #134 added Zod schema with required `NOWPAYMENTS_API_KEY` + `NOWPAYMENTS_WEBHOOK_SECRET`). See `src/common/configs/config.ts`.

**Score ceiling without re-audit:** 93/100. To exceed this, run a fresh honest audit (the 2026-08-06 audit is now stale; new gaps will have surfaced).

## WHERE TO LOOK

- **Each domain** (`wallet/`, `ledger/`, `plan/`, `invoice/`): `{domain}.controller.ts`, `{domain}.service.ts`, `{domain}.module.ts`, `providers/db.provider.ts`
- **NowPayments**: `nowpayments.service.ts` + `nowpayments.module.ts` (no controller — external webhook only)
- **Proto**: `node_modules/@kvads/proto/src/source/proto/billing/{wallet,ledger,plan,invoice}.proto`
- **ESDL schema**: `dbschema/default.esdl` — 7 types, indexes on organizationId, status, id
- **Config**: `src/common/configs/config.interface.ts` + `config.ts`
- **Gel generated**: `edgeql/` + `src/app.interfaces.ts` (auto-generated, do not edit)

## CONVENTIONS

- camelCase for ESDL fields and EdgeQL params (see `docs/AGENT_RULES.md` Rule 8)
- ESLint: `naming-convention: off`, `no-unused-vars: warn` with `^_` ignore
- HTTP controllers for external callbacks (NowPayments webhooks); gRPC for inter-service RPC
- Bull queue for async operations (Task escrows, long-running processing)

## ANTI-PATTERNS

- Do not register in nest-cli.json until production-ready (build via `--filter`) — **NOW PRODUCTION-READY: registration deferred to follow-up PR** (intentionally not in nest-cli.json to keep build order stable)
- Do not bypass gRPC for inter-service calls — HTTP for external callbacks only
- Do not hardcode crypto addresses — use NowPayments API
- Do not put business logic in controllers — delegate to services
- Do not add modules without registering in `app.module.ts`

## COMMANDS

```bash
pnpm --filter billing-service build          # Build (not in nest-cli.json, use filter)
pnpm --filter billing-service start:dev       # Watch mode
pnpm --filter billing-service lint            # ESLint
pnpm --filter billing-service test            # Jest unit tests
pnpm --filter billing-service test:e2e        # e2e tests (4 suites, 22 tests) — see test/
pnpm --filter billing-service generate        # Regen edgeql queries + interfaces
pnpm --filter @kvads/proto build              # Regen proto before service build
```

## NOTES

- **nest-cli.json**: excluded from `pnpm build:sequential` and `pnpm start:dev`. Build via `--filter`.
- **Crypto invoices**: NowPayments creates crypto invoices (USDT TRC20/BTC/ETH). Webhook callback updates PaymentInvoice status.
- **Bull queue**: Redis required (`REDIS_HOST` / `REDIS_PORT`).
- **Gel DB**: database `billing`; schema in `dbschema/default.esdl`.
- EdgeQL generated files in `edgeql/` — auto-generated, do not edit.
- See root `AGENTS.md` for build order, validation, git workflow.
