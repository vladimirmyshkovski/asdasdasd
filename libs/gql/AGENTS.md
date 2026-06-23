# libs/gql — AGENTS.md

Shared GraphQL type definitions and API client classes consumed by `api-gateway` for Apollo autoSchemaFile resolution. Not a standalone service.

## OVERVIEW

- **Package**: `@kvads/gql` — 0.0.1, UNLICENSED
- **Role**: GraphQL type models + typed API clients shared across the backend
- **Dist**: `dist/index.js` compiled by `tsc`; `src/index.ts` re-exports `src/api/`
- **Files**: ~123 total, majority in `src/__generated__/` (graphql-codegen output, `.gitignore`'d)
- **Depends on**: `@apollo/client`, `@apollo/server`, `graphql`, `react`

## STRUCTURE

```
src/
  index.ts                  # barrel: re-exports api/
  api/
    index.ts                # re-exports all domain modules + GraphApiClient class
    client.ts               # raw ApolloClient instance (InMemoryCache, localhost:4000 default)
    auth/                   # Organization, Team, Member, CustomRole, Invitation
    cms/                    # Content, Plan, Publication, Order
    media/                  # Queries
    payment/                # Currency, Invoice, Operations
    telegram/               # App, Channel
  __generated__/            # graphql-codegen output (snake_case types — DO NOT EDIT)
```

Every domain subdir (`auth/organization/`, etc.) follows a `mutations/` + `queries/` folder convention with an `index.ts` exporting a `*GraphApiClient` class.

## ENTRY POINTS

| File | Purpose |
|------|---------|
| `src/index.ts` | Public barrel — `export * from "./api"` |
| `src/api/index.ts` | Re-exports all domains + `GraphApiClient` aggregator |
| `src/api/client.ts` | Raw `ApolloClient` singleton with `InMemoryCache` |
| `src/api/auth/index.ts` | `AuthGraphApiClient` — sub-client aggregator for auth |
| `src/api/cms/index.ts` | `CmsGraphApiClient` — sub-client aggregator for cms |

## WHERE TO LOOK

- **New domain model types** → `src/api/<domain>/` — create `mutations/`, `queries/`, `index.ts` with a `*GraphApiClient` class
- **Regenerating types from schema** → `pnpm --filter @kvads/gql generate` (runs graphql-codegen, writes to `__generated__/`)
- **Barrel exports** → `src/api/index.ts` — add `export * from "./<domain>"` there
- **Codegen config** → `graphql-codegen` CLI; config at `codegen.ts` or `codegen.yml` (read before touching generation)

## CONVENTIONS

- **ESLint naming-convention: 'off'** — graphql-codegen emits snake_case types (`mutation_create_organization_args`). This is the **one allowed snake_case exception** in the project. See `docs/AGENT_RULES.md` §Исключения.
- **camelCase for own code** — all hand-written `.ts` files (clients, queries, mutations) use camelCase identifiers
- **`*GraphApiClient`** naming pattern for client classes — each domain and sub-domain has one
- **`__generated__/` ignored by ESLint** — `ignorePatterns` in `.eslintrc.js` excludes it
- **Rebarrel all exports** — each `index.ts` must `export *` from its children

## ANTI-PATTERNS

- **Editing `__generated__/`** — never. Regenerate instead. It's in `.gitignore` and CI won't have it. Write `.graphql` operation files, then `pnpm generate`.
- **Adding `naming-convention` to this package** — don't. Codegen output forces snake_case. The rule is deliberately `'off'`.
- **Importing from `__generated__/` directly** — bad practice. Import through domain `index.ts` files. Only `api/index.ts` and sub-clients should touch generated types.
- **Modifying `client.ts`** without checking how `api-gateway` bootstraps Apollo. It owns the real server config; this client is a thin dev helper.

## COMMANDS

```bash
pnpm --filter @kvads/gql generate   # run graphql-codegen (after api-gateway build)
pnpm --filter @kvads/gql build      # tsc to dist/
pnpm --filter @kvads/gql lint       # eslint
pnpm --filter @kvads/gql test       # jest
```

**Order matters**: `generate` consumes the api-gateway schema. Build api-gateway first if schema changed.

## NOTES

- `__generated__/` is `.gitignore`'d per root AGENTS.md auto-generated files table. Not committed.
- 5 domain modules: auth, cms, media, payment, telegram.
- Sub-domain pattern: `OrganizationGraphApiClient` wraps `createOrganization`, `updateOrganization`, `getOrganization`, etc.
- Queries and mutations are standalone functions (not methods on the class) re-exported separately.
