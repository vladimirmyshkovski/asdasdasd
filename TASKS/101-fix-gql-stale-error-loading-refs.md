# Task #101: Fix stale `error`/`loading` refs in libs/gql query helpers

**Status**: ✅ Done (merged 2026-07-15 via PR #69 → `f1a74966b Merge pull request #69 from vladimirmyshkovski/feature/101-fix-gql-stale-refs` + `ac3b97c07 fix(libs/gql): #101 remove stale error/loading refs from 19 query helpers`)
**Branch**: `feature/101-fix-gql-stale-refs`
**Predecessors**: Task #100 (PR #68, merged) — rimraf fix unblocked `apps/frontend/app/Dockerfile` build, but exposed this pre-existing stale-ref bug.

---

## Discovered in PR #67 CI

`apps/frontend/app/Dockerfile` build failed at `@kvads/gql` build step:
```
src/api/telegram/channel/queries/getTelegramChannelsByAccount.ts(39,58): error TS2304: Cannot find name 'error'.
src/api/telegram/channel/queries/getTelegramChannelsByAccount.ts(42,10): error TS2304: Cannot find name 'loading'.
```

## Root cause

19 query helpers in `libs/gql/src/api/**/queries/*.ts` use `client.query()` (Apollo Client imperative API) and destructure only `data`, then check `if (error)` and `if (!loading && data)`. These are vestigial references from the old `useQuery` React-hook pattern:

```ts
const { data } = await client.query({...});  // only data destructured
if (error) {                              // always undefined — Apollo has 'errors' (plural), not 'error'
  console.error("...", error);
  throw new GraphQLError(error.message);   // never throws
}
if (!loading && data) {                    // loading always undefined; data may be undefined
  return data.getTelegramChannelsByAccount;
}
```

The `try/catch` at function level already handles errors. These blocks are dead code.

## Fix

- Remove the `if (error) { ... }` block entirely (Apollo doesn't have `error`, only `errors` plural; behavior already handled by try/catch).
- Replace `if (!loading && data)` with `if (data)` to keep a proper guard against undefined data.

## Scope IN

- 19 files in `libs/gql/src/api/{auth,cms,telegram}/*/queries/*.ts`

## Scope OUT

- Production code outside `libs/gql/src/api/**/queries/*.ts`
- Behavior changes (only dead-code removal + guard simplification)
- Apollo error semantics (proper `errors` handling is a separate concern)
