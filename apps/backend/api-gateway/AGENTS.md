# AGENTS.md — api-gateway

## OVERVIEW

Sole HTTP/GQL entry point for the entire system. Apollo GraphQL with `autoSchemaFile: true` generates schema from resolvers at runtime. Swagger/OpenAPI served at `/api`. gRPC client to all 5 backend services (auth :4001, cms :4002, telegram :4003, payment :4004, billing :4005). 283 src files, 97 subdirs — largest backend service. Production, registered in nest-cli as `@app/api-gateway`.

## STRUCTURE

```
src/
├── auth/         # Auth domain: account, apikey, customrole, invitation, member, organization, team
├── billing/      # Billing domain: invoices, ledger, plans, wallets, nowpayments webhook
├── cms/          # CMS domain: content, orders, plans, publications
├── common/       # Shared: configs, decorators, directives, filters, helpers, options, pagination, plugins, scalars
├── health/       # Health check endpoint
├── media/        # Media domain: upload/download via MinIO
├── payment/      # Payment domain: amounts, currencies, invoices, operations, plans
├── telegram/     # Telegram domain: app, auth, bot, channels
├── app.module.ts # Root module — wires all modules + Apollo + Config + PostHog + Sentry
├── index.ts      # Barrel exports for NestJS module resolution
└── main.ts       # Bootstrap: Sentry init, Swagger, CORS, helmet, body-parser (50mb limit)
```

## ENTRY POINTS

| Protocol | Port | URL | Description |
|----------|------|-----|-------------|
| HTTP/REST | 4000 | `/api` | Swagger/OpenAPI docs |
| HTTP/REST | 4000 | `/health` | Health check (Terminus) |
| GraphQL | 4000 | `/graphql` | Apollo GraphQL endpoint (playground in dev) |
| gRPC client | n/a | :4001-:4005 | Outbound to backend services via `@kvads/proto` |

Apollo `include` targets: `CmsModule`, `MediaModule`, `TelegramModule`, `PaymentModule`, `BillingModule`, `ApikeyModule`. `HealthModule` is REST-only.

**Dual-channel auth:** `AuthModule` is split — REST endpoints (Swagger/Postman/3rd-party scripts) use `Authorization: X-API-KEY <key>` against `ApikeyRestController` (handled by `ApiKeyGuard`), while GraphQL requests from the Astro frontend use `Authorization: Bearer <jwt>` validated by `GqlAuthGuard`. `ApikeyResolver` is registered in Apollo `include` so users can create/manage API keys via the UI; `ApikeyModule` provides both `ApikeyRestController` (REST) and `ApikeyResolver` (GQL).

## WHERE TO LOOK

- **gRPC client options** — `parseGRPCResponse()` from `@kvads/common-module` (imported 88x here). See `modules/common-module/AGENTS.md`.
- **Protobuf contracts** — `@kvads/proto` lib (source of truth for all RPC types). See `libs/proto/AGENTS.md`.
- **Shared GQL models** — `@kvads/gql` (codegen after build). See `libs/gql/AGENTS.md`.
- **Config schema** — `src/common/configs/` for env-var shape (`config.interface.ts`).
- **Auth guards** — `src/auth/guards/` (JWT, API key, role-based).
- **Billing webhook** — `src/billing/nowpayments-webhook.controller.ts` (REST, not GQL).
- **E2E tests** — `tests/e2e/auth/` for supertest-based auth flow tests.

## CONVENTIONS

- **Modules are domains.** Each `src/*/` has its own `.module.ts` with providers, resolvers, controllers.
- **REST-only modules** (auth, health) use controllers. **GQL modules** (cms, media, telegram, payment, billing) use resolvers.
- **Barrel exports:** each domain has `index.ts` re-exporting public symbols.
- **Config is global.** Loaded via `ConfigModule.forRoot({ load: [config] })` in `AppModule`.
- **ESLint:** `naming-convention` off (external API fields), `unused-imports/no-unused-imports` is error, `sort-imports` enforced.
- **Body size:** 50mb limit via `json()` + `urlencoded()` in bootstrap.

## ANTI-PATTERNS

- Don't add REST endpoints to GQL-only domains. Keep controllers in auth/health/billing where they exist.
- Don't bypass Apollo for GQL data. All GraphQL requests must hit the Apollo server, not raw HTTP handlers.
- Don't import gRPC clients directly. Use `@kvads/proto` types + `@kvads/common-module` helpers.
- Don't hardcode gRPC ports. Use config from `src/common/configs/` with env-var overrides.
- Don't add new services without registering the gRPC client options in `common-module` first.
- Don't put business logic in resolvers — delegate to services.

## COMMANDS

```bash
pnpm --filter @app/api-gateway build        # compile
pnpm --filter @app/api-gateway start:dev     # watch mode, port 4000
pnpm --filter @app/api-gateway test          # unit tests
pnpm --filter @app/api-gateway test:e2e      # e2e tests (supertest)
```

## NOTES

- `schema.gql` generated at runtime in production (`src/schema.gql`). Committed for CI.
- Apollo error handler strips stack traces — uses `extensions.exception.response.message`.
- Sentry initialized before NestFactory for early error capture.
- CORS enabled via config flag (defaults to enabled in dev).
