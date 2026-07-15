# Task #99: Fix CI e2e pipeline to use PR source (not pre-built `latest` image)

**Status**: In Progress (PR opened on `feature/99-ci-e2e-pr-source` — 2 commits: ci(workflows) + docs(ci-cd))
**Branch**: `feature/99-ci-e2e-pr-source`
**Predecessors**: PR #64 (Organization lifecycle MVP — added soft-delete/leave/quota endpoints), PR #66 (DTO decorators — fix for body validation)
**Parent**: this is the blocker for merging any PR that adds e2e tests for endpoints introduced after PR #64

---

## Context

PR #66 (DTO decorators for e2e body validation) was opened to fix `forbidNonWhitelisted: true` failures — 19 passed / 10 failed in e2e. After fixes: **27/34 passed locally, 26/34 in CI**. The 3 CI failures are NOT regressions from PR #66.

### What happened (root cause analysis)

**`.github/workflows/e2e.yml:53-63` pulls pre-built images from `ghcr.io`:**

```yaml
- name: Pull pre-built images
  env:
    TAG: ${{ inputs.tag || 'latest' }}
  run: |
    for svc in api-gateway auth-service cms-service; do
      docker pull ghcr.io/vladimirmyshkovski/${svc}:${TAG}
    done
```

**But images in `ghcr.io/...:latest` are OUTDATED** (last push: many months ago, no auto-push pipeline):

- `.github/workflows/push.yml` is a **placeholder** ("Push workflow — not yet configured. Skipping.")
- `.github/workflows/build.yml` is `reusable: workflow_call` — does **NOT** auto-trigger on push to `develop`
- Result: `latest` image = pre-PR-#64 code, lacks `MockPlanProvider` (quota check), `soft-delete` and `leave` REST endpoints

**Concrete evidence of the gap:**

| What | Local (`pnpm test:e2e:local`) | CI (`ghcr.io/...:latest`) |
|---|---|---|
| Image source | Built from PR source via `Dockerfile.dev` | Pre-built from `ghcr.io` (outdated) |
| `soft-delete` endpoint | ✅ exists | ❌ 404 |
| `leave` endpoint | ✅ exists | ❌ 404 |
| `MockPlanProvider` (quota) | ✅ exists | ❌ 2nd POST returns 201 instead of 402 |
| Result | 27/34 ✅ | 26/34 (3 failures from this gap) |

**Multiple sessions (this one included) wasted 100M+ tokens debugging "pre-existing CI failures" that were actually outdated-image artifacts.**

### Why local = 27/34 ≠ CI = 26/34

```
Local stack:  infra/test/docker-compose.yml builds from `apps/backend/api-gateway/Dockerfile.dev`
              (uses local `src/`, `libs/`, `modules/` volume mounts → fresh source)

CI stack:     infra/ci/docker-compose.yml pulls `ghcr.io/...:latest`
              (image built many months ago, never auto-updated)
```

The 3 tests that fail in CI pass locally because **local = source of truth**.

---

## What needs to be fixed

**Goal:** CI e2e should test source from the current PR, not an outdated pre-built image.

### Recommended fix (Option C): `pull_request` trigger with image push in `build.yml`

**Why C over A over B:**

- **A: Inline build in `dev.yml` before e2e** — adds 5 min per PR (image build). Simple but slow.
- **B: Manual `gh workflow run build-and-push.yml` before each PR** — error-prone, humans forget.
- **C: Add `pull_request` trigger with `push-images: true` in `build.yml`** (recommended) — images auto-build per PR. Standard CI practice.

**Implementation steps for Option C:**

1. **Edit `.github/workflows/build.yml`** — change `on:` triggers from `workflow_call` / `workflow_dispatch` to include `pull_request: [develop]` with `push-images: true` as default for PRs.
2. **Edit `.github/workflows/dev.yml`** — change e2e job's `image-tag` input to use the SHA-tagged image built in step 1 (or keep `latest` if step 1 uses default branch).
3. **Edit `.github/workflows/push.yml`** — implement actual push (currently placeholder). Or merge `build` and `push` into one workflow.
4. **Verify** — push a test branch, watch CI build image and run e2e against it.

### Concrete changes to `.github/workflows/build.yml`

Current `on:` block:
```yaml
on:
  workflow_call:
    inputs: ...
  workflow_dispatch:
    inputs: ...
```

Change to:
```yaml
on:
  push:
    branches: [develop]
  pull_request:
    branches: [develop]
  workflow_call:    # keep for manual backfill
    inputs: ...
  workflow_dispatch:
    inputs: ...
```

In the `Build and Push` step, set `push: ${{ github.event_name == 'push' || (github.event_name == 'pull_request' && inputs.push-images) || inputs.push-images == true }}` so PRs push to a PR-specific tag (e.g., `pr-1234`) not `latest` (avoid clobbering `main` `latest` on every PR merge).

### Why NOT recommended: `latest` from auto-push

If we just make build trigger on PR merge to develop and push to `latest`:
- During a PR's CI run, the PR's image is NOT yet in `latest` (only on merge to develop)
- So PR CI still tests old `latest` — same problem

**Solution:** Each PR gets its own image tag (e.g., `pr-{number}-{sha}`), and `e2e.yml` pulls that PR-specific image.

---

## Verification checklist

After implementing the fix:

- [ ] Open a test PR with new e2e tests
- [ ] Watch CI run: build step should create `ghcr.io/.../api-gateway:pr-N-sha`
- [ ] e2e step should pull that PR-specific tag
- [ ] e2e tests should test **PR code**, not `latest`
- [ ] Open PR #66 again, verify `E2E Tests / E2E REST` → ✅ pass (no more 3 outdated-image failures)
- [ ] Once PR #66 e2e is green, **then** PR #66 can merge

---

## Anti-patterns (DO NOT do these)

❌ **Add `jest.retryTimes()` to mask CI flakes** — hides real bugs.
❌ **`it.skip` for tests that "fail in CI only"** — same.
❌ **Mark failures as "pre-existing" in commit message without root cause** — same.
❌ **Set `forbidNonWhitelisted: false` in `main.ts`** — security regression.
❌ **Edit `apps/backend/api-gateway/Dockerfile` or `apps/backend/auth-service/Dockerfile`** — those are for prod artifacts, not base image. See `docs/CHECKLISTS/SERVICE_READINESS.md` §SERVICE_READINESS for the distinction.
❌ **Re-tag `latest` manually via `docker tag ... && docker push ...`** — manual fixes don't scale.

---

## Context for new agent

If you're a new agent reading this, **read these first** (in order):

1. `AGENTS.md` — especially "Обязательно перед началом работы" (mandatory pre-flight checklist, recently updated with KNOWN_ISSUES link)
2. `docs/KNOWN_ISSUES.md#1` — the original "CI E2E prebuilt images" issue with full diagnostic procedure
3. `docs/user-context/preferences/ci-e2e-image-source-of-truth.md` — preference file with diagnostic procedure + anti-patterns (recently created)
4. `docs/CI-CD.md` — full CI/CD reference
5. `docs/CHECKLISTS/SERVICE_READINESS.md` — production-readiness checklist, especially §CI images

**Workflow before changing CI:**

1. Verify the problem still exists (run CI, capture the 3 failing test names)
2. Confirm root cause (`docker run --rm ghcr.io/vladimirmyshkovski/api-gateway:latest grep <new_code> /usr/src/app/dist/` — if empty, image outdated)
3. Plan the fix (Option C recommended, see "Concrete changes" above)
4. Implement in a **separate PR** — not in PR #66 (DTO decorators) and not in any PR with new endpoints

**This is INFRASTRUCTURE work, not feature work.** No code logic should change in apps/. Only `.github/workflows/*.yml` and possibly `infra/ci/`.

---

## Scope IN

- Modify `.github/workflows/build.yml` to trigger on `pull_request`
- Modify `.github/workflows/push.yml` to implement actual push (or merge with build.yml)
- Modify `.github/workflows/e2e.yml` to pull PR-specific image tag, not `latest`
- Modify `.github/workflows/dev.yml` to pass correct image tag to e2e.yml
- Add PR-specific image tag convention (e.g., `pr-{number}-{short-sha}`)
- Update `docs/CI-CD.md` with new flow
- Update `KNOWN_ISSUES.md#1` to mark as resolved

## Scope OUT (must NOT have)

- Do NOT modify `apps/backend/*` source code
- Do NOT modify test code in `apps/backend/api-gateway/test/`
- Do NOT modify `infra/test/` (local e2e — different from CI e2e)
- Do NOT change Dockerfile.dev / Dockerfile (those are for prod artifacts)
- Do NOT add retries, skip flaky tests, or bypass validation
- Do NOT close PR #66's e2e issues by editing PR #66 — fix them by fixing the pipeline

---

## Related links

- **PR #66** (DTO decorators): https://github.com/vladimirmyshkovski/asdasdasd/pull/66
- **PR #64** (Org lifecycle, the source of the endpoints that fail in outdated image): https://github.com/vladimirmyshkovski/asdasdasd/pull/64
- **KNOWN_ISSUES.md#1** (the original issue this task fixes): `docs/KNOWN_ISSUES.md`
- **TASKS/98** (related — pre-existing CMS/cms-service e2e infra bugs, separate from this task)
- **AGENTS.md** (read first, especially "Обязательно перед началом работы" section)
