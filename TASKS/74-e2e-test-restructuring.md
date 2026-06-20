# Task #74: E2E Test Restructuring

**Status**: In Progress
**Branch**: `feature/74-e2e-test-restructuring`

---

## Description

Restructure e2e test infrastructure to support:
1. Local development (one-command `pnpm test:e2e` against `infra/local` stack)
2. CI (registry-based docker-compose, lightweight, pulls pre-built images)

`infra/test/` is a hybrid: contains both test code (specs, helpers, jest config) and infrastructure (docker-compose, scripts, Dockerfile). Split it:

- **Test code** → move to `apps/backend/api-gateway/test/` (code lives near its owner)
- **CI infrastructure** → new `infra/ci/` (registry-based docker-compose, lightweight)
- **Local infrastructure** → `infra/local/` (untouched, base.Dockerfile stays)

## Goals

- `infra/ci/docker-compose.yml` accepts `REGISTRY`, `AUTH_TAG`, `API_TAG`, `EDGEDB_TAG` env vars
- `infra/ci/` is lightweight — only `init-edgedb` is built locally, rest pulled from registry
- `infra/test/` is fully removed after migration
- No production code touched
- `infra/local/base.Dockerfile` stays in place, untouched

## Changes

- `apps/backend/api-gateway/test/` — added 5 e2e specs (app, customrole, invitation, organization, team) + helpers/ + jest-e2e.config.ts
- `apps/backend/auth-service/test/`, `payment-service/test/`, `billing-service/test/`, `cms-service/test/`, `telegram-service/test/` — removed stale boilerplate (app.e2e-spec.ts + jest-e2e.json)
- `apps/backend/api-gateway/test/` — removed stale duplicates (docker-compose.e2e.yaml, jest-e2e.json, test-app.ts)
- `apps/backend/api-gateway/package.json` — `@types/jest` bumped to `^29.5.0`, `test:e2e` script updated to use new `jest-e2e.config.ts`
- `infra/ci/` — new directory with docker-compose.yml, Makefile, Dockerfile.init-edgedb, init-edgedb.sh, run-tests.sh, scripts/wait-ready.sh, services/
- `infra/test/` — fully removed
- `.github/workflows/e2e.yml` — updated to point to `infra/ci/`
- `pnpm-workspace.yaml` — removed `infra/test` from workspace packages

## How to test

1. **Local dev:**
   ```bash
   # In one terminal: bring up infra/local stack
   make -C infra/local up
   # In another terminal: run e2e tests
   cd apps/backend/api-gateway && pnpm test:e2e
   ```

2. **CI simulation:**
   ```bash
   REGISTRY=ghcr.io/kvads AUTH_TAG=latest API_TAG=latest EDGEDB_TAG=latest \
     make -C infra/ci test
   ```

## Notes

- Pre-existing build issue: `@kvads/proto` must be built first (`pnpm --filter @kvads/proto build`) for TypeScript to resolve `@proto/*` imports. Not related to this task.
- `agent-prompt-run-e2e-stack.md` mentioned in plan did not exist — skipped.
