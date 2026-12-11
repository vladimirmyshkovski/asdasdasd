# Task #215: CI — build only changed PR images

**Status**: Done
**Branch**: `feature/215-ci-changed-image-matrix` (merged as `78c94ebdb`, PR #260, 2026-12-12)
**Source**: observed on PRs #253–#256 — every PR rebuilds all 7 images
serially on one self-hosted runner, ~13 min each, ~2 h per PR including e2e.

---

## Problem

`.github/workflows/build.yml` builds the full image matrix for every pull
request: api-gateway, auth-service, cms-service, telegram-service,
billing-service, app, site. PRs that touch one service (or only docs/TASKS)
still pay for all seven builds, and the e2e job waits for them. The
`Detect changed areas` job already exists but only gates e2e selection — the
build matrix ignores it. This is the main throughput bottleneck for the
remaining T3 work.

## Design

- **One source of truth for path mapping.** Add a small script
  (`scripts/changed-areas.sh` or a composite action) that maps changed files
  to areas; both `build.yml` and `e2e.yml` consume its JSON output.
- **Area map** (unrecognized path → `all`, so a new directory never
  under-builds):
  - `apps/backend/api-gateway/**` → `api-gateway`
  - `apps/backend/auth-service/**` → `auth-service`
  - `apps/backend/cms-service/**` → `cms-service`
  - `apps/backend/telegram-service/**` → `telegram-service`
  - `apps/backend/billing-service/**` → `billing-service`
  - `apps/frontend/app/**` → `app`, `apps/frontend/site/**` → `site`
  - shared backend: `modules/**`, `libs/proto/**`, workspace root
    `package.json` / `pnpm-lock.yaml` / `pnpm-workspace.yaml` / `tsconfig*` /
    `.npmrc` / `nest-cli.json` → all backend services (and `app`/`site` for
    `libs/gql/**`)
  - `docs/**`, `TASKS/**`, `*.md`, `.github/**`, `infra/**` → no images
    (`infra/ci` changes must still run the e2e job, so treat `infra/ci/**`
    as `e2e-only`, not `all`)
- **`build.yml`**:
  - PR: matrix = changed images only, tagged `pr-<number>-<sha>` (unchanged
    images keep the existing `latest` tag).
  - push to `develop`: full matrix + `latest` (unchanged behaviour).
- **`e2e.yml`**:
  - PR: compose overrides only the changed images to the PR tag; unchanged
    services stay on `latest` (the current behaviour already pulls `latest`
    for absent tags). If no runtime area changed, skip e2e entirely (and make
    the required check still report success via a skipped job or a
    path-filtered workflow — required checks must not stay pending).
  - develop: full e2e on `latest`.
- **KNOWN_ISSUES #1** is about stale `latest` in CI e2e; update it with the
  new rule (PR images for changed areas, `latest` only for untouched).

## Acceptance

Verified on PR #260 itself: `Build PR image` and `Quality Gate` skipped,
`E2E Tests` ran on `latest` and passed in 8m30s, `Readiness JSON Gate` and
`Task Lifecycle Check` passed. The single-image path is verified by the next
PR (#212).

- docs-only PR: Quality Gate + readiness checks only, no image builds, well
  under 10 minutes
- single-service PR: exactly one service image (plus dependents when shared
  paths changed)
- develop push still publishes all seven `latest` images
- e2e for a single-service PR still exercises the changed service
- a new top-level directory defaults to `all` (verified with a scratch PR)

## Risks

- Under-building an image because a shared dependency was missed → keep the
  default-`all` rule and a test PR that touches `libs/proto`.
- Branch protection may list the per-image build checks as required; a
  skipped matrix job can stay pending. Either make the matrix a single
  dynamic job (recommended) or update required checks.
