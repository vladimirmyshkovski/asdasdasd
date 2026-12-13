# Task #238: drop unused Apollo Server deps from `libs/gql`

**Status**: Done
**Branch**: `feature/238-gql-dead-deps`
**Source**: frontend dependency audit (#232/#233) — the last two high
advisories in the app/site prod tree are `@graphql-tools/utils@11`
(`GHSA-7mx3-vvmw-hjmv`, `GHSA-c4qx-w738-7hr3`, fixed only in `>=12.0.2`).

## Problem

`libs/gql` declares three runtime dependencies its source never imports:

| Dependency | Used in `libs/gql/src`? | Why it matters |
|------------|------------------------|----------------|
| `@apollo/server@^5.5.1` | no | pulls `@graphql-tools/schema@10` → `@graphql-tools/utils@11` (advisory) into the **frontend** prod tree |
| `@graphql-tools/links@^10.0.8` | no | pulls `@graphql-tools/utils@11` (advisory) directly |
| `react@^18.3.1` | no | `@apollo/client/core` needs no React; kept only if a peer requires it |

The GQL client uses `@apollo/client` (core); nothing in `libs/gql` starts an
Apollo Server. Docker images and `pnpm --prod deploy` for the app/site install
these server packages for no reason.

## Plan

1. Remove `@apollo/server` and `@graphql-tools/links` from
   `libs/gql/package.json` dependencies; leave `@apollo/client` (and `react`
   if the peer resolution needs it — verify with `pnpm install`).
2. `pnpm install` and confirm the lockfile drops the packages from the
   app/site prod tree.
3. Verify `pnpm --filter @kvads/app why @graphql-tools/utils` no longer shows
   `@apollo/server`/`@graphql-tools/links`; the advisory versions are gone from
   the frontend graph.
4. Run `@kvads/gql` build/lint/generate, app/site check/build.
5. Update `docs/DEPENDENCIES.md`.

## Done criteria

- `libs/gql` has no unused runtime dependencies.
- App/site prod dependency trees no longer contain `@graphql-tools/utils@11`.
- Codegen, `astro check`, builds, lint and bundle budgets still pass.
- The gateway keeps its own `@apollo/server` (Nest Apollo still needs it).

## Result (PR #288, squash `ff582c1f8`)

- `@apollo/server`, `@graphql-tools/links` and `react` removed from
  `libs/gql`; only `@apollo/client` remains.
- `@graphql-tools/utils@11` (two high prototype-pollution advisories) is gone
  from the app/site prod tree (`pnpm --filter @kvads/app why` is empty).
- gql generate/build/lint, app check/build, site check green; the gateway
  keeps its own Apollo Server.


## Non-goals

- Upgrading `@apollo/server`/`@graphql-tools/utils` in the **api-gateway**
  (still pinned by Apollo 5; separate evaluation with runtime tests).
- Apollo Client 3 → 4.
- `publications` (Astro 3, out of scope).
