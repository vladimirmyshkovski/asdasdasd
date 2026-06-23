# AGENTS.md — billing-service

## OVERVIEW

- Hybrid HTTP+gRPC microservice on **:4005** (NestFactory.create + connectMicroservice)
- Status: **WIP** — not in nest-cli.json `projects`; build via `--filter`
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
```

## ENTRY POINTS

| File | Role |
|------|------|
| `src/main.ts` | Hybrid bootstrap: HTTP (NestFactory.create) + gRPC microservice `0.0.0.0:4005` with wallet/ledger/plan/invoice `.proto` |
| `src/app.module.ts` | Root module: registers 5 domain modules (wallet, ledger, plan, invoice, nowpayments) + global infrastructure |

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

- Do not register in nest-cli.json until production-ready (build via `--filter`)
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
