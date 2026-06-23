# AGENTS.md -- payment-service

## OVERVIEW

gRPC `:4004`. **WIP** (pre-existing build failure -- skip with `--filter` / `|| true`). EVM blockchain payments (viem, wagmi, @noble/curves). 5 proto domains. Gel DB + Bull/Redis. Sentry, PostHog, Novu.

## STRUCTURE

```
src/
  app.module.ts         # Root: imports 6 domain modules + Bull + Sentry etc
  main.ts               # gRPC bootstrap (0.0.0.0:4004), loads 5 .proto files
  common/               # Configs, CryptoProvider, gRPC client options
  gateway/              # Payment gateway (config, scheduler, codegen)
  invoice/ + plan/      # Domains with Bull queue consumers
  operation/ + currency/ + amount/  # Standard domain modules
  types/                # Global type declarations
```

Each domain: `{name}.controller.ts`, `{name}.service.ts`, `{name}.module.ts`, `{name}.logger.ts`, `client/`, `provider/`.

## ENTRY POINTS

| File | Purpose |
|------|---------|
| `src/main.ts` | gRPC bootstrap, loads 5 `.proto` files |
| `src/app.module.ts` | Root: wires 6 domain modules + Bull + Sentry + PostHog + Novu |
| `src/{domain}/{domain}.controller.ts` | gRPC controller per domain |
| `src/{domain}/{domain}.service.ts` | Business logic per domain |

## WHERE TO LOOK

| Path | What |
|------|------|
| `dbschema/default.esdl` | Core schema: PaymentInvoice, PaymentEvmInvoice, PaymentPlan, PaymentOperation, PaymentCurrency, PaymentAmount |
| `dbschema/base.esdl` | Shared base types: Currency, Amount, Timestamp, Event, SoftDeleteble |
| `libs/proto/src/source/proto/payment/` | 5 Proto definitions (amount, currency, invoice, operation, plan) |
| `Dockerfile` | Multi-stage build, exposes `:4004` |
| `wagmi.config.ts` | Wagmi CLI config for EVM chain integration |

## CONVENTIONS

- **ESLint naming-convention:** camelCase code, PascalCase types/enums (see `.eslintrc.js`)
- **ESDL + EdgeQL:** camelCase fields/params per docs/AGENT_RULES.md Rule 8
- **Gel schema:** `base.esdl` provides abstract types; `default.esdl` extends them
- **@kvads/proto:** source of truth for gRPC; regenerate via `pnpm generate`
- **Domain pattern:** controller -> service -> client (DB) layered per domain
- **EdgeQL:** run `pnpm generate:edgeql` after ESDL changes

## ANTI-PATTERNS

- Do NOT bypass `CryptoProvider` for blockchain key ops
- Do NOT add HTTP endpoints -- gRPC-only. Use api-gateway
- Do NOT edit auto-generated files (`*.pb.ts`, `*.pb.js`, `*.interfaces.ts`, `edgeql/`, `gateway.generated.ts`)

## COMMANDS

```bash
pnpm --filter payment-service build                          # May fail (WIP)
pnpm --filter payment-service build 2>/dev/null || true      # Ignore WIP errors
pnpm --filter payment-service start:dev                      # Dev watch
pnpm --filter payment-service test                           # Unit tests
pnpm --filter payment-service lint                           # ESLint
pnpm --filter payment-service generate:edgeql                # Regen EdgeQL
pnpm generate                                                # Regen proto + edgeql
```

## NOTES

- Reference root AGENTS.md for workspace conventions; docs/AGENT_RULES.md for expanded rules
- WIP: pre-existing build failure. Use `|| true` when building from root
- Registered in nest-cli.json as `@app/payment-service`
- Build succeeds in Docker despite WIP status (multi-stage prebuilds workspace deps)
- Gel DB: `gel project init` + `gel instance link` per service
