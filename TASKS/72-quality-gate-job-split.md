# Task #72: Split quality-gate.yml into Lint and Build jobs (capitalized display names)

**Status**: In Progress
**Branch**: `feature/71-quality-gate-job-names`

---

## Description

The reusable workflow `.github/workflows/quality-gate.yml` previously had a single `lint-and-build` job with kebab-case, lowercase display. The job ID in `dev.yml` was also `quality-gate:` (lowercase, kebab-case), which caused GitHub to display the PR check list as:

- `quality-gate / lint-and-build` (lowercase, slash, ugly)

This task splits the single job into two:
- **`Lint`** (id: `lint`) — runs `pnpm install --frozen-lockfile` + `pnpm run --parallel lint`
- **`Build`** (id: `build`) — depends on `Lint` via `needs: lint`, runs `pnpm install --frozen-lockfile` + `pnpm build:sequential`

PR check UI now shows:
- `Quality Gate / Lint`
- `Quality Gate / Build`
- `Dev CI / Task Lifecycle Check (§2.5)`

(Note: the `quality-gate:` job ID in `dev.yml` was also given a `name: Quality Gate` field by PR #15, so the slash display is now `Quality Gate / Lint` instead of `quality-gate / Lint`.)

`dev.yml` was not modified by this task — the caller invokes the entire reusable workflow, internal job names propagate automatically.

## Changes

- `.github/workflows/quality-gate.yml` — split single `lint-and-build` job into `lint` + `build` with capitalized display names; `build` has `needs: lint` for fail-fast.

## Implementation Notes

- Both jobs duplicate the install+cache setup (checkout, pnpm setup, node setup, pnpm store cache, protoc, frozen install). This is acceptable because GitHub Actions gives each job a fresh VM. The pnpm store cache makes the second install fast.
- Commands preserved exactly: `pnpm install --frozen-lockfile`, `pnpm run --parallel lint`, `pnpm build:sequential`.
- Workflow-level `name: Quality Gate`, `concurrency:`, and `permissions:` blocks preserved.

## References

- PR #16 (this task)
- PR #15 (security fix to task-lifecycle-check, also added `name: Quality Gate` to dev.yml)
- Task #70 (Task Lifecycle Check CI job, the parent task)
- Task #27 (overall CI/CD work)
