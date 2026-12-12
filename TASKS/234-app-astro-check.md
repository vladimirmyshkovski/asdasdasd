# Task #234: app `astro check` clean + type-check in CI

**Status**: Done
**Branch**: `feature/234-app-astro-check`
**Source**: #232 added `moduleResolution: bundler` and cleared the Astro 7
resolution errors, but `astro check` still reports 76 pre-existing strict-mode
errors. It is not part of CI, so nothing stops the debt from growing.

---

## Problem

`pnpm --filter @kvads/app exec astro check` reports **76 errors in 49 files**
(175 files checked). The app builds because Vite/esbuild does not type-check,
so these are real type holes that have never been gated.

Clusters:

| Cluster | Count | Root cause |
|---------|-------|------------|
| `fetchPolicy` not in auth query options | 16 | `libs/gql` auth helpers accept `{ token }` while the app passes `{ token, fetchPolicy }`; the CMS helpers already accept it |
| `error` is `unknown` in `catch` | 12 | `catch (error) { error = error.message }` assigns to the catch binding, which shadows the page-level `error` string |
| stale hand-written GraphQL models | ~20 | pages redeclare `Publication`/`Execution`/`Plan` shapes instead of deriving them from the query return type, so nullable query fields do not match |
| `FormDataEntryValue` passed as `string` | 4 | `data.get(...) as string` does not narrow `File` |
| form component props too strict | 5 | `PublicationForm` extends the full model but is rendered with `{ errors }` only; `PlanForm.channel` is required in create mode; `PublicationTable` requires `path/offset/limit/planId` when the page passes only `publications` |
| real one-off bugs | ~19 | `acceptInvitation` returns a string but the page reads `.id`/`.organizationId`; `invoices` typed as a double array; `redirectUrl` used outside its `try`; Telegram channel create/update inputs do not match the mutation; `errors[field]` indexing; `key` on `<li>` |

## Plan

1. Add `fetchPolicy?: FetchPolicy` to the eight auth query helpers in
   `libs/gql` (same pattern as the CMS helpers).
2. Fix the catch blocks to assign the page-level `error` string, not the catch
   binding.
3. Derive page model types from the query helpers
   (`NonNullable<Awaited<ReturnType<typeof getX>>>`) instead of hand-written
   copies.
4. Narrow `FormData` values with `String(...)`.
5. Loosen the three form component prop types to what the pages actually pass.
6. Fix the one-off bugs against the current generated schema.
7. Add `"check": "astro check"` to the app scripts and run it in the Quality
   Gate build job **after** `pnpm --filter @kvads/gql generate` (the generated
   types are gitignored).

## Done criteria

- `pnpm --filter @kvads/app check` exits 0 (0 errors, warnings allowed).
- `check` runs in the Quality Gate after the gql codegen step.
- `build`, `lint`, tests, `check:bundle` still pass.
- No behavior change beyond the bugs the type errors exposed.

## Non-goals

- Regenerating the committed `apps/backend/api-gateway/src/schema.gql`
  snapshot (stale since June; separate task).
- `astro check` hints/`any` cleanup — only errors are gated.
- `publications` (Astro 3, out of scope).

## Result (PR #284, squash `ba0985bc2`)

- `pnpm --filter @kvads/app check` exits 0 (76 → 0 errors, 81 hints).
- The eight auth query helpers accept `fetchPolicy`; the execution query
  selects `startAt`/`endAt`.
- 53 files, +190/−359: stale hand-written models replaced by
  `NonNullable<Awaited<ReturnType<typeof getX>>>`, catch bindings no longer
  shadow the page error, `FormData` values narrowed, form props loosened,
  and the real bugs the types exposed fixed.
- Quality Gate runs the check after gql codegen; Build/Lint/Readiness/
  Lifecycle passed on PR #284.
