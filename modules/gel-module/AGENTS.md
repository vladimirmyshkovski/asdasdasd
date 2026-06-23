# gel-module AGENTS.md

## OVERVIEW

Provides Gel (EdgeDB) database client and NestJS provider. Top-3 imported module across the codebase, used by every service that owns a `dbschema/` directory. Replaced legacy edgedb-module. Postgres-compatible backend.

## STRUCTURE

```
lib/
  index.ts          Barrel export: GelService, GelModule
  gel.module.ts     DynamicModule with static register(client)
  gel.service.ts    Wraps gel client, implements OnModuleInit
```

Two files in lib/. No subdirectories. EdgeQL generated snapshots go in `edgeql/` (run via `pnpm generate:edgeql`).

## ENTRY POINTS

| Export | Kind | Purpose |
|--------|------|---------|
| `GelModule` | DynamicModule | `GelModule.register(client)` -- consumer passes the raw gel client |
| `GelService` | Provider | Injects `GEL_CLIENT` token, calls `ensureConnected()` on init |

Consumers import `GelModule.register(client)` into their NestJS module imports. Then inject `GelService` to get the connected client.

## WHERE TO LOOK

- `gel.module.ts` -- the register() factory, provider wiring, exports
- `gel.service.ts` -- client wrapper, lifecycle hooks, future query helpers
- `edgeql/` -- auto-generated typed EdgeQL queries (gitignored? check .gitignore)
- `dbschema/` in each consuming service -- ESDL schema files for that service
- `docs/AGENT_IMPLEMENTATION_GUIDE.md` -- Layer 1 (ESDL) + Layer 2 (EdgeQL) naming conventions

## CONVENTIONS

- ESDL field names: **camelCase** (not snake_case)
- EdgeQL query parameters: **camelCase**
- TypeScript: camelCase enforced via `@typescript-eslint/naming-convention`
- Module follows NestJS dynamic module pattern (not `forRoot` / `forFeature`)
- Client token is string `"GEL_CLIENT"` -- not a Symbol or InjectionToken class
- See `docs/AGENT_RULES.md` Rule 8 for full naming rules

## ANTI-PATTERNS

- **Don't** create multiple gel clients per service. Register once, inject GelService.
- **Don't** import gel-module in modules without dbschema/. It's only needed where EdgeQL is used.
- **Don't** hardcode credentials in the module. The `gel` package picks them from env / `gel.toml`.
- **Don't** use `createClient()` inside GelService -- the client is injected by the consumer so each service controls its own connection config.
- **Don't** edit `edgeql/` files directly. They are auto-generated. Regenerate via `pnpm generate:edgeql`.

## COMMANDS

```bash
# Regenerate typed EdgeQL queries
pnpm --filter @kvads/gel-module generate:edgeql

# Build
pnpm --filter @kvads/gel-module build

# Run tests
pnpm --filter @kvads/gel-module test
```

## NOTES

- `GelService` exposes `client` as `any` -- no wrapper methods yet. Add typed query helpers here.
- Future: replace `"GEL_CLIENT"` string token with a branded InjectionToken for type safety.
- The `gel` npm package (v2.x) supersedes the old `edgedb` package. API is compatible but some types differ.
- See root AGENTS.md for architecture overview, build order, and service dependency graph.
