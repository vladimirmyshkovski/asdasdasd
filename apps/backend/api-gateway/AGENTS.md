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
| HTTP/REST | 4000 | `/metrics` | Prometheus metrics scrape endpoint (internal) |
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
- **HTTP infrastructure (added in #96):**
  - `src/common/middleware/correlation-id.middleware.ts` — assigns `x-request-id` UUID to every request, stashes on `req.correlationId`.
  - `src/common/filters/all-exceptions.filter.ts` — global AllExceptionsFilter, formats error responses with `correlationId` for traceability.
  - `src/common/prometheus/metrics.module.ts` — PrometheusModule wired with `kvads_` prefix on custom metrics.
  - `src/common/prometheus/http-metrics.interceptor.ts` — records HTTP request count + duration histogram, registered as `APP_INTERCEPTOR`.
  - `src/main.ts` — wires ValidationPipe with `whitelist: true` + `forbidNonWhitelisted: true` (mass-assignment protection), `GqlThrottlerGuard` as global `APP_GUARD` (100 req/60s default), helmet AFTER cors.
  - `src/auth/types/{jwt-user.payload,api-key-user.payload}.ts` — typed payload interfaces replacing `any` from `req.user`.
  - `src/common/errors/constants.ts` — `UNRECOGNIZED_ERROR_MESSAGE` constant for default 502 fallback.

## CONVENTIONS

- **Modules are domains.** Each `src/*/` has its own `.module.ts` with providers, resolvers, controllers.
- **REST-only modules** (auth, health) use controllers. **GQL modules** (cms, media, telegram, payment, billing) use resolvers.
- **Barrel exports:** each domain has `index.ts` re-exporting public symbols.
- **Config is global.** Loaded via `ConfigModule.forRoot({ load: [config] })` in `AppModule`.
- **ESLint:** `naming-convention` off (external API fields), `unused-imports/no-unused-imports` is error, `sort-imports` enforced.
- **Body size:** 50mb limit via `json()` + `urlencoded()` in bootstrap.
- **Type safety:** user payload types in `src/auth/types/*.payload.ts` (never `any` from `req.user`).
- **Error handling pattern:** controllers do NOT have try/catch around gRPC calls — rely on AllExceptionsFilter to convert gRPC errors to HTTP. Use `getXServiceError()` helpers for service-specific error mapping.
- **Permission gates:** for admin operations, use `@UseGuards(PermissionGuard) + @RequirePermission('PermissionName')` at method level. PermissionGuard calls auth-service `checkPermission` RPC. See [`docs/auth/PERMISSIONS.md`](../../../../docs/auth/PERMISSIONS.md) for the naming convention and endpoint matrix.
- **Rate limiting:** `GqlThrottlerGuard` is `APP_GUARD` (GraphQL-aware `ThrottlerGuard`; per resolver class + method keys). Per-endpoint override via `@Throttle({ default: { limit, ttl } })`. Default: 100 req/60s.
- **Swagger:** every public REST method must have `@ApiOperation({ summary, description })` and `@ApiBearerAuth('JWT-auth')` or `'API-key'`. See `docs/CHECKLISTS/SERVICE_READINESS.md`.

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
pnpm --filter @app/api-gateway schema:generate  # rebuild src/schema.gql (after build)
pnpm --filter @app/api-gateway start:dev     # watch mode, port 4000
pnpm --filter @app/api-gateway test          # unit tests
pnpm --filter @app/api-gateway test:e2e      # e2e tests (supertest)
```

## NOTES

- `schema.gql` is the input for `@kvads/gql` codegen; committed for CI.
  Regenerate with `schema:generate` (boots `AppModule`, no HTTP/TLS) after any
  resolver/model change, then `pnpm --filter @kvads/gql generate`. The Quality
  Gate fails when the committed file drifts.
- Apollo error handler strips stack traces — uses `extensions.exception.response.message`.
- Sentry initialized before NestFactory for early error capture.
- CORS enabled via config flag (defaults to enabled in dev).
- Correlation IDs (`x-request-id`) propagated to gRPC client metadata for cross-service tracing.
- `helmet` applied AFTER `cors` to avoid CORS preflight failures (helmet before CORS would strip CORS headers).
- /metrics endpoint is intentionally UNAUTHENTICATED (internal Prometheus scrape via NetworkPolicy / firewall rules).
