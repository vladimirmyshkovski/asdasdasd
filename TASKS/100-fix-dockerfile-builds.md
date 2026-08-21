# Task #100: Fix pre-existing Dockerfile build bugs (rimraf missing + .npmrc not copied)

**Status**: ✅ Done (merged 2026-07-15 via PR #68 → `520e7cadb fix(dockerfile,libs/gql): #100 unblock app + telegram-service CI builds`)
**Branch**: `feature/100-fix-dockerfile-builds`
**Predecessors**: PR #67 (Task #99 — CI e2e pipeline). PR #67 exposed these pre-existing bugs by building all 6 services per PR.
**Discovered**: While running PR #67 CI — `build-pr-image` matrix had 2 failures that blocked downstream e2e.

---

## What was fixed in this PR

### Bug A — `rimraf: not found` in `apps/frontend/app/Dockerfile`
- **Root cause:** `libs/gql/package.json` `prebuild: "rimraf dist"` referenced `rimraf` but it was missing from `devDependencies`. `pnpm install --frozen-lockfile` installs nothing → `rimraf` binary not in `node_modules/.bin/`.
- **Fix:** Added `"rimraf": "^6.1.3"` to `libs/gql/devDependencies` + regenerated `pnpm-lock.yaml`.
- **Verified:** Local `docker build -f apps/frontend/app/Dockerfile` now passes the `rimraf` step. Unmasks Bug C below.

### Bug B — `Cannot read file '/usr/src/app/tsconfig.json'` in `telegram-service/Dockerfile`
- **Root cause:** `telegram-service/Dockerfile` line 11 didn't COPY `.npmrc`, unlike `api-gateway/Dockerfile`. Without `.npmrc`, pnpm uses default `shamefully-hoist=false` (isolated). `pnpm exec tsc` in `libs/proto` (which `extends "../../tsconfig.json"`) couldn't resolve the parent tsconfig through isolated layout.
- **Fix:** Added `.npmrc` to COPY line, matching `api-gateway/Dockerfile` pattern.
- **Verified:** Local `docker build -f apps/backend/telegram-service/Dockerfile` completes successfully.

### Bug C — Stale `error`/`loading` references in `libs/gql` (NOT fixed in this PR — out of scope)
- **Root cause:** 19 query helpers in `libs/gql/src/api/**/queries/*.ts` destructure only `data` from `await client.query(...)`, then check `if (error)` and `if (!loading && data)` — these are vestigial from old `useQuery` hook pattern (Apollo React hook), unreachable code. Was masked by Bug A.
- **Status:** Documented in KNOWN_ISSUES.md #4. Will be fixed in a separate PR (substantial code refactor across 19 files — needs separate scope).

---

## Scope IN
- `apps/backend/telegram-service/Dockerfile` — add `.npmrc` to COPY
- `libs/gql/package.json` — add `rimraf` to `devDependencies`
- `pnpm-lock.yaml` — regen for rimraf addition
- `docs/KNOWN_ISSUES.md` — add issues #2, #3, #4

## Scope OUT
- The 19 stale `error`/`loading` references in `libs/gql/src/api/**/queries/*.ts` (substantial code refactor — separate PR)
- Any production code changes outside `libs/gql/package.json`
