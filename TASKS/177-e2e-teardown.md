# Task #177: Tear down the CI e2e stack after every run

**Status**: Done
**Branch**: `feature/177-e2e-teardown` (PR #220)
**Source**: disk audit 2026-12-08; `.github/workflows/e2e.yml`, `infra/ci/Makefile`

---

## Problem

`infra/ci/Makefile` `up` leaves the stack running by design (debugging), but
`e2e.yml` never calls `make down`. On the persistent self-hosted runner each
e2e run leaves `kvads-ci-{api,auth,cms,telegram,edgedb,redis}` containers and
the Gel volume behind:

- the merged PR #219 run still had 4 service containers `Up 38 minutes` after
  the job finished, holding images and ~RAM;
- containers and data leak between PRs (the next `make up` reuses them, so a
  stale auth/gateway image can serve the next run's tests);
- `docker rmi` of the PR image tags fails with `must force` until the containers
  are removed.

## Change

- Add a final `if: always()` step to the `e2e-rest` job:
  `make -C infra/ci down` (compose `down -v`), gated by the same condition that
  started the stack (`setup-infra == true || workflow_dispatch`).
- `always()` keeps the behavior on test failure (logs are captured by the
  preceding step before teardown).

## Acceptance

- Next Dev CI run leaves no `kvads-ci-*` containers and no `infra_ci_*` volumes.
- A failed run still shows the captured service logs in the job summary.
- PR image tags can be deleted after merge without `--force`.

## Done (2026-12-08)

- Merged via PR #220 (squash `29b0cc353`).
- Dev CI skips E2E for CI-only changes, so the step is validated by local
  `make -C infra/ci down` (6 containers, network and volumes removed) and will
  run on the next code PR that executes E2E.
