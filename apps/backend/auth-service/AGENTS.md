# AGENTS.md

High-signal reference for auth-service. Read this before modifying any auth-service file.
## OVERVIEW

gRPC microservice on :4001. Handles accounts, organizations, teams, members, roles, invitations, API keys. NestJS with Gel (EdgeDB) backend. Production. 55 source files.

Imports: `@kvads/{proto, gel-module, sentry-module}`. No Redis/cache wiring — the service is gRPC + Gel only.

## STRUCTURE

```
src/
  auth/          -- account controller, pb stubs, module, logger, interfaces
  organization/  -- controller + service + db.provider
  team/          -- controller + service + db.provider
  member/        -- controller + service + db.provider
  role/          -- controller + service + db.provider
  invitation/    -- controller + service + db.provider
  apikey/        -- controller + service + db.provider
  common/        -- configs, constants, transport, options
  clients/       -- db.client.ts
  providers/     -- db.provider.ts (shared)
```

Each domain module follows the same pattern: controller.ts, service.ts, module.ts, db.provider.ts, index.ts.

## ENTRY POINTS

| File | Role |
|------|------|
| `src/main.ts` | Bootstrap: gRPC server (`AUTH_SERVICE_HOST/PORT`, default `0.0.0.0:4001`), health check, Sentry init |
| `src/app.module.ts` | Root module: imports 7 domain modules + Config, Sentry; registers `HealthController` |
| `src/auth/` | Re-exports all pb types, AUTH_PACKAGE_NAME, all proto service names |

Proto services (7): Account, Organization, Team, Member, CustomRole, Invitation, ApiKey.

## WHERE TO LOOK
- **Schema:** `dbschema/auth.esdl` -- defines Permission, TeamRole enums + Account, Organization, Team, TeamMember, CustomRole, Member, Invitation, ApiKey types
- **Permission naming convention:** [`docs/auth/PERMISSIONS.md`](../../../docs/auth/PERMISSIONS.md) -- single source of truth for enum, roles, and endpoint matrix
- **Proto definitions:** `libs/proto/src/source/proto/auth/*.proto` (7 files, one per domain)
- **Generated proto stubs:** `src/auth/*.pb.ts` (auto-generated, committed)
- **EdgeQL queries:** `edgeql/queries/` (generated, not to hand-edit)
- **Gel generated interfaces:** `src/auth/auth.interfaces.ts` (auto-generated `cms.interfaces.ts`-equivalent)
- **Docs:** `docs/services/AUTH.md`, `docs/DATABASE.md`, `docs/AGENT_RULES.md` Правило 1

## CONVENTIONS
- **camelCase** for all TypeScript (enforced by ESLint `@typescript-eslint/naming-convention`)
- **PascalCase** for types, interfaces, enums
- **ESDL/PascalCase** for Gel types (`Permission`, `TeamRole`, `Account` etc.) per AGENT_RULES.md Правило 8
- ESLint ignores: `*.interfaces.ts`, `*.d.ts`, `test/**`, `*.pb.ts`
- Each domain: controller (gRPC handler) -> service (business logic) -> db.provider (EdgeQL queries)
- Errors are logged in the service `catch`; `GlobalRpcExceptionFilter` maps unhandled errors to gRPC `INTERNAL`

## ANTI-PATTERNS
- Do NOT hand-edit `*.pb.ts` or `*.interfaces.ts` -- regenerate via `pnpm generate`
- Do NOT modify `edgeql/` directly -- it is generated from `.edgeql` query files
- Do NOT add raw SQL/Gel queries outside `dbqueries/` or `db.provider.ts`
- Do NOT add new proto services without adding to `AUTH_PROTO_PATHS` in `main.ts`
- Do NOT disable ESLint naming convention without verification in AGENTS.md

## COMMANDS

```bash
pnpm start:dev        # watch mode on :4001
pnpm build            # compile to dist/
pnpm test             # unit tests (Jest)
pnpm test:e2e         # e2e tests
pnpm generate         # regen edgeql + interfaces
pnpm lint             # ESLint check
```

Also in root: `pnpm build:sequential` builds dep order (auth after proto + modules).

## NOTES
- Sentry init happens before NestFactory in `main.ts` -- DSN comes from env
- `grpc.health.v1.Health/Check` is served from `proto/health.proto`; k8s probes call it
- Listen address/port come from `AUTH_SERVICE_HOST/PORT`; legacy `MESSAGE_SERVICE_*` still works
- Config fails fast at boot on an invalid port (`src/common/configs/config.ts`)
- `INTERNAL_CONTEXT_SECRET` (shared with api-gateway) signs `x-internal-context`; an org-scoped RPC without a valid token gets `PERMISSION_DENIED`. Unset = enforcement off outside production, boot fails in production
- `AUTH_METRICS_PORT` serves `kvads_auth_service_rpc_total{method,result}` plus the default registry on `/metrics`; unset = no listener. Metrics are internal and unauthenticated
- `x-request-id` from the gateway is logged on auth errors and attached to Sentry events; unhandled and `INTERNAL` errors are captured (no-op without `SENTRY_DSN`)
- `@app/auth-service` registered in root `nest-cli.json` with `tsconfig.build.json`
- `pnpm generate:migration` creates Gel migrations from ESDL changes
- auth.esdl uses `using extension auth;` and `using extension ai;` for Gel extensions
