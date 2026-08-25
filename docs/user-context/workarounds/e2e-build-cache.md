---
type: workaround
topic: e2e-build-cache
discovered_at: 2026-08-23
discovered_by: sisyphus
confidence: high
verified_by_user: true
applies_to: backend
---

**Related:** [KNOWN_ISSUES.md](../../KNOWN_ISSUES.md)

# e2e build cache traps (auth-service and others)

When e2e tests run but your code changes don't seem to take effect, the issue
is almost always one of three layered caches. Burn them all in this order.

## The cache chain (root → leaf)

1. **Host tsbuildinfo**: `apps/backend/<service>/tsconfig.*.tsbuildinfo`
   - TypeScript incremental build cache
   - If present at build context, `nest build` uses stale cache
   - Fix: `rm -f apps/backend/auth-service/*.tsbuildinfo`

2. **Base image**: `kvads-local-base:latest`
   - Built by `infra/local/base.Dockerfile` with `COPY apps/ ./apps/`
   - If older than your src edit, image has stale src
   - Fix: `docker build -f infra/local/base.Dockerfile -t kvads-local-base:latest .`

3. **Service image**: `kvads-e2e-local-auth`
   - Built by `infra/local/services/<service>/Dockerfile.dev`
   - Runs `pnpm build` during build phase → compiles src → dist
   - Even with `--no-cache`, uses stale base image (which has stale src)
   - Fix: `docker compose -f infra/test/docker-compose.yml build --no-cache auth`

4. **Container runtime**: dist/ is from IMAGE, not bind-mounted
   - Source is bind-mounted (`:ro`), but dist is baked into image
   - Running `pnpm build` inside container writes to image's COW layer
   - Container restart LOSES those changes (image layer is read-only)
   - Fix: edit src → rebuild base → rebuild service image → restart container

## The foolproof workflow (when in doubt, do ALL)

```bash
# 1. Delete tsbuildinfo
rm -f apps/backend/auth-service/*.tsbuildinfo

# 2. Rebuild base image (carries new src)
docker build -f infra/local/base.Dockerfile -t kvads-local-base:latest .

# 3. Rebuild service image (compiles new dist)
docker compose -f infra/test/docker-compose.yml build --no-cache auth

# 4. Restart container (loads new dist)
docker compose -f infra/test/docker-compose.yml up -d auth

# 5. Verify dist matches src
docker exec kvads-e2e-auth cat /workspace/apps/backend/auth-service/dist/<file>.js | grep -A 5 "<pattern>"

# 6. Run e2e
bash infra/test/run.sh
```

## Debugging a "why isn't my code running?" situation

```bash
# 1. Verify src on host has the change
grep -c "<pattern>" apps/backend/auth-service/src/<file>.ts

# 2. Verify base image has the change
docker run --rm kvads-local-base:latest cat /workspace/apps/backend/auth-service/src/<file>.ts | grep -c "<pattern>"

# 3. Verify service image dist has the change
docker exec kvads-e2e-auth grep -c "<pattern>" /workspace/apps/backend/auth-service/dist/<file>.js

# 4. If 1=yes, 2=no → rebuild base
#    If 1=yes, 2=yes, 3=no → rebuild service image
#    If 1=yes, 2=yes, 3=yes → check if container is the right one
```

## Why this isn't documented in AGENTS.md

The build is run from inside a Docker container (per `infra/local/services/.../Dockerfile.dev`),
not from the host. The `pnpm build` is invoked during `docker build`, not
during local dev. Source mounts in `infra/test/docker-compose.yml` are for
**runtime reading of generated files** (edgeql, proto stubs) — not for the
build step.

## Gotcha: `pnpm` modifies `package.json` via corepack

The first `pnpm` invocation in any new environment auto-adds:
```json
"packageManager": "pnpm@9.15.0+sha512...."
```

This shows up as `M package.json` after running `pnpm install`. It's a
corepack artifact, not from your work. Revert with
`git checkout HEAD -- package.json` before committing.

## Time cost

Full rebuild cycle (steps 1-4 above) takes ~3-4 minutes:
- Base image: 30-60s
- Service image: 60-90s
- Container restart: 30s
- e2e test run: 60-90s

Worth it for confidence. For iterative debugging, use bind-mount approach
(documented in `kvads-local-base-build.md`).