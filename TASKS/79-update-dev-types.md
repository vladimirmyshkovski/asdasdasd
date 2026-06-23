# Task #79: Update dev dependencies (merge Dependabot PRs #2, #3, #4)

**Status**: In Progress
**Branch**: `79-update-dev-types`

---

## Description
Consolidate 3 open Dependabot PRs (#2, #3, #4) into a single validated update of `@types/node` (16→26), `@types/express` (4→5), `@types/passport-jwt` (3→4). All three are dev-only `@types/*` major-version bumps that fail the same CI guard (§2.5 Task Lifecycle Check) because no TASKS entry exists. A single PR gives one validated path through Quality Gate.

## Why
- Dependabot opened 3 separate PRs (#2, #3, #4) for major `@types/*` bumps.
- Each fails CI's `Task Lifecycle Check (§2.5)` because no TASKS entry exists — partial-fail state.
- Consolidating into Task #79 gives one validated path (lint + sequential build + e2e) instead of 3 partial-fail PRs.

## Acceptance Criteria
- Branch `79-update-dev-types` created from `develop` HEAD (260a69c52)
- Dependabot branches merged in risk order: express → passport-jwt → node
- `pnpm install` exits 0
- `pnpm lint` exits 0
- `pnpm build:sequential` exits 0
- `pnpm test:e2e:local:teardown` exits 0 (full local e2e via `infra/test/run.sh`)
- PR opened to develop with cross-link to closed Dependabot PRs
- 3 original Dependabot PRs closed with comment cross-linking to new PR
- Task #79 moved to Done in `TASKS/INDEX.md` after PR merge

## Risk Acknowledged
`@types/node` 16→26 is a 10-major-version jump. Build may surface type errors that need fixing in auth/api code. If unfixable, revert the offending merge.

## Draft Plan
See `.omo/plans/update-dev-dependencies.md`

## Notes
- Worktree: `asdasdasd-api` (on develop). `asdasdasd` worktree has `feature/78-auth-gateway-alignment` mid-flight — DO NOT touch.
- Order: express (smallest) → passport-jwt → node (biggest).
- `pnpm build` (parallel) WILL fail on a clean build per AGENTS.md known-issues; must use `pnpm build:sequential`.
