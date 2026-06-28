# Task #85-followup: Fix local e2e infra

## Status: BLOCKING any future schema refactor verification.

## Problem

`pnpm test:e2e:local` fails with:
```
src/publication/publication.service.ts:30 - error TS2307:
  Cannot find module '@kvads/proto/target/cms/publication/publication.pb'
Found 55 errors. Watching for file changes.
```

The cms-service container in `infra/test/docker-compose.yml` cannot find `@kvads/proto` because:
1. The Dockerfile.dev (`infra/local/services/cms-service/Dockerfile.dev`) runs `pnpm start:dev` directly — no `pnpm --filter @kvads/proto build` step
2. Volume mount `- ../../proto:/workspace/proto:ro` is EMPTY in the worktree (proto/ directory doesn't exist in git)
3. When empty `proto/` directory is created, the mount shadows whatever was in the container, breaking the import

Plus secondary issues:
- Auth tokens in test helpers (`apiKeyAuth()` returns `kvads_f1e62311-...`) may not match seeded keys in `infra/test/init-edgedb.sh` (which seeds `kvads_f1e623` and `kvads_1a5505`)
- 401 errors on auth tests suggest this

## Root cause analysis

The `infra/test/` docker-compose was designed to work with prebuilt images that already have `@kvads/proto/dist` baked in. For local builds-from-source, the proto library needs to be built before container start.

## Fix (concrete steps)

### Step 1: Fix `proto/` mount
**Option A (recommended):** Remove the `proto/` volume mount entirely. The `libs` mount already provides the proto source. The build process (or Dockerfile) should handle building it.

**Option B:** Change the Dockerfile.dev to build proto before start:
```dockerfile
FROM kvads-local-base:latest
WORKDIR /workspace
RUN pnpm --filter @kvads/proto build
WORKDIR /workspace/apps/backend/cms-service
CMD ["pnpm", "start:dev"]
```

### Step 2: Verify build in container
After fix, `docker exec kvads-e2e-cms ls /workspace/libs/proto/dist/target` should show generated proto files.

### Step 3: Fix auth token mismatch (if separate issue)
- Check that `infra/test/init-edgedb.sh` seeds the same key prefix used in `apps/backend/api-gateway/test/helpers/index.ts`
- Current: `OWNER_API_KEY = 'kvads_f1e62311-187c-4e60-910e-cf0d13a1aaf2'`
- Seed: `keyPrefix := 'kvads_f1e623'`
- The prefix matches but full key is constructed differently. May need to align.

### Step 4: Run e2e to verify
```bash
cd /home/vladimirmyshkovski/Programs/TypeScript/worktree-85-cms-schema
pnpm test:e2e:local
```
Expected: all 29 tests pass (24 already passed on CI, need to verify the 5 that were failing locally)

## Files to modify

- `infra/test/docker-compose.yml` — remove or fix `proto/` volume mount
- `infra/local/services/cms-service/Dockerfile.dev` — add proto build step
- `infra/local/services/api-gateway/Dockerfile.dev` — same
- `infra/local/services/auth-service/Dockerfile.dev` — same
- `apps/backend/api-gateway/test/helpers/index.ts` — align API key with seed if needed

## Impact

This is a **systemic issue** — every future refactor that touches the database schema, proto definitions, or service layer will face the same problem until local e2e is fixed. The CI prebuilt images work because they were built at a time when the infra was working, but the local build-from-source path is broken.

## Why this matters

Without working local e2e, agents cannot verify their changes before pushing to CI. This leads to:
- Wasted CI minutes on debug cycles
- False confidence from CI passing (against prebuilt images, not new code)
- Agents filing "pre-existing infra" follow-ups instead of fixing
- Systemic test rot

## Acceptance criteria

- `pnpm test:e2e:local` passes all 29 tests on develop branch (no refactor)
- `pnpm test:e2e:local` passes all 29 tests on `85-cms-schema-refactor` branch (with my refactor)
- No `proto/` directory needed in worktree
- No auth token mismatches in tests
- Documented in AGENTS.md or CONTRIBUTING.md how to run e2e locally

## Related to

- Task #85: CMS Schema W1 — Platform-Agnostic Refactor
- Branch: `85-cms-schema-refactor` (17 commits ahead, PR #47 DRAFT)
- W3 (e2e verification) in plan is blocked on this
