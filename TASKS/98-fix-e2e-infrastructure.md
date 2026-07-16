# Task #98: Fix pre-existing e2e infrastructure bugs blocking PR #97 merge

**Status**: Backlog (CI red on PR #64 — e2e + Task Lifecycle Check)
**Branch**: `feature/98-fix-e2e-infrastructure`
**Predecessors**: PR #64 (feat(auth): #97 org-lifecycle), PR #96 (auth-api-gateway-production-readiness)
**Parent**: this task is the blocker for merging #97

---

## Context

PR #64 (Organization lifecycle MVP) has 14 commits ready to merge, but GitHub CI is RED:

| Check | Status | Cause |
|-------|--------|-------|
| Quality Gate / Lint | ✅ pass | — |
| Quality Gate / Build | ✅ pass | — |
| Task Lifecycle Check (§2.5) | ❌ fail | PR body missing `Closes #97` reference |
| E2E Tests / E2E REST | ❌ fail | Pre-existing infra bugs (see below) |

Backend code in PR #64 is correct and production-ready. The 2 failures are infrastructure-level:

1. **Task Lifecycle Check**: `Closes #97` was added to PR body via `gh pr edit` but the current body doesn't contain it (likely the edit was overwritten by a subsequent `gh pr edit` call). Trivial fix: re-add `Closes #97` to PR body.

2. **E2E Tests fail** due to 2 pre-existing bugs in api-gateway + cms-service that were introduced in PR #96 but not caught (PR #96 itself passed CI because tests were deferred — see PR #96's `Known debt: 4/29 e2e tests skipped`).

---

## Bugs to fix

### Bug 1: api-gateway Prometheus metrics DI failure (PR #96 regression)

**Symptom:**
```
Nest can't resolve dependencies of the HttpMetricsInterceptor
  type: 'HttpMetricsInterceptor',
  dependencies: [
    'PROM_METRIC_KVADS_HTTP_REQUESTS_TOTAL',
    'PROM_METRIC_KVADS_HTTP_REQUEST_DURATION_SECONDS'
  ]
```

**Root cause:** `HttpMetricsInterceptor` is registered as `APP_INTERCEPTOR` (global), but the metric providers (`makeCounterProvider`/`makeHistogramProvider` for `kvads_http_requests_total` / `kvads_http_request_duration_seconds`) are scoped to `MetricsModule`. Without `@Global()` on `MetricsModule`, the providers are not injectable from the global interceptor context.

**Partial fix already in PR #64:** commit `782d8af31` adds `@Global()` to `MetricsModule`. This needs validation in CI.

**Tasks:**
- [ ] Verify `MetricsModule` is `@Global()` (commit 782d8af31 in PR #64)
- [ ] Rebuild `kvads-local-base:latest` so Docker image picks up the fix
- [ ] Run `pnpm test:e2e:local:teardown` locally — api-gateway should boot
- [ ] If still failing, inspect `MetricsModule` providers vs `@willsoto/nestjs-prometheus` docs — may need to also add to `exports` array, or use `PrometheusModule.register({ providers: [...] })` pattern

### Bug 2: CMS Docker DNS resolution (PR #96 regression)

**Symptom:**
```
14 UNAVAILABLE: Name resolution failed for target dns:cms:4002
```

**Root cause:** api-gateway tries to connect to cms-service via gRPC at `cms:4002`, but Docker's embedded DNS can't resolve `cms` hostname. Either the docker-compose service is named differently, or the service needs to be on the same Docker network with a discoverable name.

**Tasks:**
- [ ] Inspect `infra/test/docker-compose.yml` — verify `cms` service name matches what api-gateway expects
- [ ] Check `apps/backend/api-gateway/src/main.ts` — what hostname does it use for cms-service gRPC?
- [ ] If services are on separate docker-compose projects, add `links:` or `network_mode:` to bridge
- [ ] If using `infra/ci/docker-compose.yml` for CI, make sure it's self-contained

### Bug 3: Task Lifecycle Check — PR body missing `Closes #97`

**Trivial:** re-add `Closes #97` to PR #64 body. The check enforces §2.5 of `CONTRIBUTING.md` (every PR must reference a task).

### Bug 4: CI e2e uses 22-month-old `latest` image (discovered in PR #66, July 2026)

**Symptom:** PR #66 (DTO decorators) fails 3/34 organization-lifecycle e2e tests in CI:
- `rejects a 2nd org with QUOTA_EXCEEDED`: Expected 402, Received 201
- `soft-deletes an organization (201)`: Expected 201, Received 404
- `leaves an organization as Owner (solo)`: Expected 201, Received 404

**Local:** 27/34 passed (all my fixes work). Lint + build green locally. 5 consecutive Jest runs of `organization-lifecycle` pass 4/4 each.

**Root cause:**
- `.github/workflows/e2e.yml` line 56: `TAG: ${{ inputs.tag || 'latest' }}` — pulls `ghcr.io/vladimirmyshkovski/{api-gateway,auth-service,cms-service}:latest`
- `ghcr.io/vladimirmyshkovski/api-gateway:latest` was last pushed **22 months ago** (before PR #64 quota logic, soft-delete/leave RPCs existed)
- 22-month image has no `MockPlanProvider` → no quota check → 2nd POST returns 201
- 22-month image has no `/soft-delete` and no `/leave` REST endpoints → 404
- `build-and-push` workflow only runs on `workflow_call`/`workflow_dispatch` with `push-images: true` — never triggered automatically

**Fix options:**
- **A:** Add a `Build` step in `dev.yml` before e2e (5 min slower per PR) — best for correctness
- **B:** Run `gh workflow run build-and-push.yml` manually before each PR (error-prone)
- **C:** Add `pull_request` trigger with `push-images: true` to `build-and-push` (recommended) — images auto-build per PR

**Tasks:**
- [ ] Verify `latest` in ghcr.io is outdated (inspect image history)
- [ ] Option C: add `pull_request: [develop]` to `build.yml` on: triggers with `push-images: true`
- [ ] Option A (fallback): add inline build step in `dev.yml` before e2e.yml workflow_call
- [ ] After fix, re-run PR #66 e2e — expect 27/34 passed in CI

---

## Scope IN

1. Investigate and fix Prometheus DI in api-gateway
2. Investigate and fix CMS DNS resolution
3. Re-add `Closes #97` to PR #64 body
4. Verify `pnpm test:e2e:local:teardown` passes locally
5. Verify CI on PR #64 is green
6. Merge PR #64 to develop

## Scope OUT (must NOT have)

- Don't modify PR #64's backend code (it's correct)
- Don't refactor MetricsModule beyond fixing the DI issue
- Don't change e2e test assertions (tests in #97 are correct)
- Don't add new tests beyond the 5 already in `organization-lifecycle.e2e-spec.ts`

## Open questions

1. **Why did PR #96 pass CI if these bugs existed?** Likely because the e2e tests were skipped/deferred in PR #96 (per TASKS/96: "Known debt: 4/29 e2e tests skipped"). When PR #97's CI ran the full suite, the pre-existing bugs surfaced.
2. **Does the `@Global()` fix in PR #64 fully resolve the Prometheus DI?** Need to verify by running e2e after rebuilding the base image.
3. **Is the CMS DNS issue environment-specific (CI only) or also local?** Need to check both `pnpm test:e2e:local:teardown` and CI logs.

## Acceptance Criteria

- [ ] `pnpm test:e2e:local:teardown` passes (all 34 tests)
- [ ] PR #64 CI: all 4 checks green (Lint, Build, Task Lifecycle, E2E)
- [ ] No regression in existing tests (29 pre-existing + 5 new = 34 total)
- [ ] `MetricsModule` correctly provides metrics to APP_INTERCEPTOR
- [ ] api-gateway can resolve `cms` hostname in Docker network
- [ ] PR #64 merged to develop

## Open Decisions

- **Option A:** Fix both bugs in this PR, then merge #97. Cleaner but couples infra fixes to #97.
- **Option B:** Fix bugs in this PR as separate commits, then rebase PR #64 on top. Cleaner git history.
- **Option C:** Merge PR #64 with e2e marked as known-failing, fix bugs in #98. Fastest but leaves CI red.

**Recommendation: Option A** — single PR, fix bugs + verify CI green + merge. The bugs are pre-existing but blocking #97 merge, so they belong in the same release.

## Definition of Done

1. All 3 bugs fixed
2. `pnpm test:e2e:local:teardown` — 34/34 passing
3. PR #64 CI green
4. PR #64 merged to develop
5. Document the root causes in `docs/KNOWN_ISSUES.md` so future PRs don't re-introduce
