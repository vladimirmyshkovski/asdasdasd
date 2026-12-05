# Task #156: CI/CD cost optimization

**Status**: ✅ Done
**Branch**: `feature/156-ci-cost-optimization` (merged)
**Merged**: PR #194 → `develop` `80909ad22` (squash, 2026-12-05)

---

## Description

Every PR currently builds all six Docker images (api-gateway, auth-service, cms-service,
telegram-service, app, site) regardless of what changed. A backend PR burns ~11 minutes on the two
frontend images and a docs/TASKS-only PR burns the whole matrix. The goal is a changed-paths aware
pipeline: backend PRs build backend images, frontend PRs build frontend images, docs/TASKS-only PRs
skip the heavy jobs, and the develop push rebuilds only changed services.

## Why

GitHub Actions is the current bottleneck and the repo has a finite monthly budget. The local e2e is
the source of truth; the CI e2e only needs backend images. Cutting unused image builds keeps the
same verification coverage with a fraction of the minutes.

## Acceptance Criteria

- Backend PR: dynamic matrix = api-gateway, auth-service, cms-service, telegram-service.
- Frontend PR: dynamic matrix = app and/or site (only changed ones).
- docs/TASKS/.github-only PR: `Quality Gate`, image build, and CI e2e are skipped; Task Lifecycle
  and Readiness still run.
- CI e2e runs only for backend changes or an explicit `run-e2e` PR label.
- develop push builds only changed services (shared `libs/`, `modules/`, manifests → all backend;
  `libs/gql` → frontends too); docs/.github-only pushes skip `Docker Build`.
- `pnpm lint` / `pnpm build:sequential` / e2e baseline 140/5/0 unchanged for code PRs.

## Draft Plan

1. `dev.yml`: `changes` job (git diff against the PR base) outputs `code`, `services` (JSON matrix),
   `run-e2e`; gate `quality-gate`, `build-pr-image`, `e2e`.
2. `build.yml`: `services` input, `prepare` job that computes the matrix for PR / push / dispatch,
   dynamic `fromJSON` matrix; `paths-ignore` for docs/TASKS/md/.github on the develop push.
3. `e2e.yml`: `run-e2e` input; skip the REST job when false.
4. Follow-up: move chat-confirm to a merge gate; retain only needed artifacts/cache.

## Notes

- Concurrency (`dev.yml` cancel-in-progress) and Docker GHA cache already exist.
- **Merged** via PR #194 (`80909ad22`). Actionlint clean; matrix simulations verified
  (backend+app=5, docs=0, frontend+label=4, shared push=6).
- **Watch the first backend PR:** it exercises the `prepare` dynamic matrix end to end. If the
  backend build matrix or the e2e gating misbehaves, fix before relying on the new pipeline.
- Follow-up: move chat-confirm out of per-push Task Lifecycle into a merge-time gate (the current
  regex can be satisfied by any `chat-confirm` mention in the body).
