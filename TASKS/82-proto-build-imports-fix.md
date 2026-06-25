# Task #82: Fix libs/proto build pipeline (js leak + bad imports)

**Status**: Done
**Branch**: `feature/81-proto-build-imports-fix` (PR #31) + `feature/81-proto-paths-followup` (PR #35)
**PRs**: #31 (squash-merged `3a5d15048`), #35 (squash-merged `237daa486`)

> Note: PR #31 title uses `#81` (soft label, same as PR #25's `#77` for cms-e2e which became #80).
> Actual tracking number is #82. The existing #81 task (lifecycle check docs) is unrelated
> and remains in Done section. Recent PRs #32-#35 used #83-#85.

---

## Description

`libs/proto` had three accumulating defects caused by previous LLM agents:

1. **Source pollution**: `compile:pb:js` script wrote `.pb.js`/`.d.ts`/`.js.map` into
   `src/target/<domain>/` (47 bogus files in source tree).
2. **Wrong import paths**: 102 imports used `@kvads/proto/src/target/...` (wrong, exposed
   internal `/src/`) and 53 used `@kvads/proto/dist/target/...` (verbose, exposed `/dist/`).
3. **Bogus compile step**: `compile:pb:js` no longer needed — single `pnpm exec tsc` with
   `outDir: ./dist` handles all compilation including `.pb.ts`.

## What was changed

### PR #31 (libs/proto refactor)

- `libs/proto/package.json`:
  - Drop `compile:pb:js` script (replaced by single `tsc` call)
  - Add `types: "./dist/index.d.ts"` field
  - Add `exports` map with wildcard `"./target/*": "./dist/target/*"`
  - Add `"./package.json": "./package.json"` (for `require.resolve('@kvads/proto/package.json')` in api-gateway)
- `tsconfig.json` (root): update `@kvads/proto` paths mapping from `/src/target/*` to `/target/*`
- 6 service tsconfigs: add `@kvads/proto` paths (child `paths` OVERRIDE parent's, not merge)
- `modules/common-module/tsconfig.json`: add `@kvads/proto` paths (standalone, doesn't extend root)
- `modules/common-module/lib/options/client.options.ts`: rewrite 21 double-quoted imports
- 99 import line rewrites across apps/*/src/ (single-quoted)
- 47 deleted `.pb.js`/`.pb.d.ts`/`.js.map` files from `src/target/`

### PR #35 (auth-service follow-up)

- `apps/backend/auth-service/tsconfig.json`: add paths for 4 more `@kvads/*` modules
  (gel-module, novu-module, posthog-module, sentry-module)
  - Discovered during local e2e verification of PR #31
  - Same fix already in `cms-service` from PR #31

## Key technical findings (lessons learned)

1. **`moduleResolution: "node"` (default) does NOT read `exports` field** — need BOTH
   `exports` (runtime, Node 12+) AND `paths` (compile time, tsc).
2. **Child tsconfig `paths` OVERRIDE parent's, not merge** — must duplicate in each child.
3. **`exports` map BLOCKS everything not in whitelist** — must add `"./package.json"` if
   any code uses `require.resolve('@kvads/proto/package.json')`.
4. **Sed for imports must cover BOTH quote styles** — `'...'` AND `"..."` (missed this first pass).
5. **`tsconfig.paths` with `baseUrl` and relative paths** — `baseUrl` and `paths` combine, so
   if `baseUrl: "../../"` and `paths: ["../../x"]`, the `../../` is applied to baseUrl AGAIN.
   Fix: `baseUrl` points to root, `paths` are simple relative-to-baseUrl.
6. **Container images are immutable** — `kvads-local-base` baked in old `@kvads/proto`.
   Local e2e workaround: `docker cp` new tsconfig + `docker restart`.
7. **For tsc paths in services**, ALL `@kvads/*` modules need entries (not just `proto`):
   common-module, gel-module, novu-module, posthog-module, sentry-module, minio-client-module, etc.

## Verification

- [x] `pnpm --filter @kvads/proto build`: 202 dist files generated, 0 source pollution
- [x] `find libs/proto/src/target -name "*.js" -o -name "*.d.ts"`: 0 results
- [x] `grep -rn "from '@kvads/proto/src/target" apps modules libs`: 0 results
- [x] `grep -rn "from '@kvads/proto/dist/target" apps modules libs`: 0 results
- [x] `pnpm build:sequential`: exit 0 (all 6 services + libs + 11 modules)
- [x] `pnpm lint`: exit 0 (0 errors, 16 pre-existing warnings unchanged)
- [x] `pnpm test:e2e`: 8 suites passed, 25 tests passed, 4 skipped (intentional), 0 failed

CI on PR #31: Quality Gate / Build, Lint, Task Lifecycle Check — all PASS on first run.
