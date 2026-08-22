---
type: fact
topic: e2e-baseline-state
discovered_at: 2026-08-22
discovered_by: sisyphus
confidence: high
verified_by_user: true
applies_to: all
---

**Related:** TASKS/147, TASKS/151, TASKS/152 (all merged to develop)

# e2e baseline state (as of 2026-08-22)

`pnpm test:e2e:local:teardown` → **140 passed, 5 skipped, 0 failed**.

The 5 skipped are environment-dependent (`apps/backend/api-gateway/test/health.e2e-spec.ts` skips payment-service/billing-service/telegram-service when service URL env vars are unset in `infra/test/docker-compose.yml`).

## What was done to get here

| Task | Commit | What |
|------|--------|------|
| #147 | `408e77d18` | Root cause triplet: duplicate reflect-metadata + jest version skew + cms-service postinstall wiping queries files |
| #151 | `31bed643e` | Containerized test runner — `pnpm install --ignore-scripts` in `infra/local/base.Dockerfile` + `infra/test/run.sh` uses `docker exec` instead of host pnpm |
| #152 | `49308faeb` | Mechanical `rimraf dist` → `rm -rf dist` in 19 package.json prebuild scripts (pnpm 9.15.0 hoisting bug workaround) |

## What NEVER to do

- ❌ Run `pnpm test:e2e` from HOST (no gel CLI, no working tree)
- ❌ Run `pnpm install --frozen-lockfile` from HOST (pnpm 9.15.0 hoisting bug → broken installs)
- ❌ Use `git pull` that triggers husky lint on env mismatch — use `--no-verify` for env-broken commits

## CI e2e uses pre-built `latest` image (NOT source code)

⚠️ `e2e.yml:53-63` does `docker pull ghcr.io/vladimirmyshkovski/{api-gateway,auth-service,cms-service}:latest`
- `latest` may be OUTDATED → before debugging CI failure, verify image has new code:
  ```bash
  docker run --rm ghcr.io/vladimirmyshkovski/api-gateway:latest grep <new_endpoint>
  ```
- If NOT found → image outdated, NOT your PR's bug
- Source of truth is `pnpm test:e2e:local:teardown` (builds from source)