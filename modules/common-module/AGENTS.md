# common-module AGENTS.md

## OVERVIEW

Shared NestJS utilities library (`@kvads/common-module`). No service-specific business logic. Provides gRPC client configs, logger decorators, and Observable-to-Promise conversion. Imported by api-gateway and all 5 backend services. Top-3 imported module in the monorepo.

## STRUCTURE

```
lib/
  index.ts          — barrel: re-exports decorators, options, helpers
  decorators/
    index.ts          — MethodLoggerDecorator, ClassLoggerDecorator, logger, getLogger
    logger.decorator.ts  — decorator implementations (132 LOC)
  helpers/
    index.ts          — parseGRPCResponse<T>() (15 LOC)
  options/
    index.ts          — re-exports client.options
    client.options.ts — `options` mega-map + 20 named constant exports (258 LOC)
test/               — (empty, no test directory yet)
```

Uses `lib/` layout (NOT `src/`), consistent with other modules.

## ENTRY POINTS

| Export | Source | Purpose |
|--------|--------|---------|
| `parseGRPCResponse<T>()` | `helpers/` | Unwraps Observable/Promise/plain to Promise<T>. Imported ~88x in api-gateway |
| `options` | `options/` | Mega-map of gRPC client configs for all microservices, keyed by proto service name |
| `*_CLIENT_OPTIONS` (20x) | `options/` | Named constants like `AUTH_SERVICE_CLIENT_OPTIONS`, `PLAN_SERVICE_CLIENT_OPTIONS` |
| `MethodLoggerDecorator` | `decorators/` | Method-level logging with timestamp, transform, optional custom logger |
| `ClassLoggerDecorator` | `decorators/` | Class-level logging (wraps all methods). Supports `deep`, `exclude`, `excludePrefix` |
| `logger` / `getLogger()` | `decorators/` | ConsoleLogger factory (NODE_ENV-aware) |
| `copyMetadata()` | `decorators/` | Copies Reflect metadata between function objects |

## WHERE TO LOOK

- **Add a new gRPC client config** → `lib/options/client.options.ts`. Import proto service name, add entry to `options` object, export a named `*_CLIENT_OPTIONS` constant.
- **Modify logging behavior** → `lib/decorators/logger.decorator.ts`. Contains both decorator implementations.
- **Change Observable handling** → `lib/helpers/index.ts`. Single function, low complexity.

## CONVENTIONS

- All exports are re-exported through `lib/index.ts` barrel.
- Named `*_CLIENT_OPTIONS` constants mirror the `options` keys exactly (suffixed with `_CLIENT_OPTIONS`).
- ESLint: `@typescript-eslint/naming-convention` enforced — camelCase for variables/methods/properties, PascalCase for types/enums. `no-explicit-any` is OFF.
- Dependencies: `@kvads/proto` for service names, `@nestjs/microservices` for Transport.GRPC enum, `rxjs` for Observable.

## ANTI-PATTERNS

- Do NOT add business logic. This module is pure NestJS infrastructure plumbing.
- Do NOT add new dependencies unless shared across 3+ services. Prefer local copies otherwise.
- Do NOT import from service modules (e.g. `auth-service`, `cms-service`). Only import from `@kvads/proto`.
- Do NOT create a NestJS `@Module()` class. This is a utility library, not a feature module.
- Do NOT duplicate proto package paths in `client.options.ts`. Derive them from `@kvads/proto` imports.

## COMMANDS

```bash
pnpm --filter @kvads/common-module build    # nest build
pnpm --filter @kvads/common-module lint     # eslint on lib/ + test/
```

## NOTES

- Root AGENTS.md has the full monorepo context. docs/AGENT_RULES.md has naming and docs rules.
- 258 lines in `client.options.ts` is the largest file — keep it that way.
- No EdgeQL or ESDL schema (no database access). No dbschema/ directory.
- The `options` object is declared `as const` for literal type inference.
