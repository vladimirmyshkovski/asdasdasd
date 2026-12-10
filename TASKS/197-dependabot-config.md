# Task #197: Fix dependabot config — dead target branch and ungrouped @types

**Status**: Done — merged in PR #241
**Branch**: `feature/197-dependabot-config`

---

## Problem

`.github/dependabot.yml` has been pointing its weekly npm block at
`target-branch: 11_12_25_ivan`, a branch that does not exist on the remote or
locally. That block has produced nothing since May. The monthly
`husky`/`@types/*` block has no `target-branch`, so it falls back to the
default branch (`develop`) — that is where the stale #190–#193 came from, all
conflicting since Nov 1 and therefore unable to run any workflow.

Also, the monthly block has no `groups`, so every `@types` bump arrives as a
separate PR (four stale PRs instead of one), and its commit prefix does not
match the repo's conventional-commit types.

## Scope

1. Remove the dead `target-branch: 11_12_25_ivan` — default to `develop`.
2. Group the monthly `@types/*` (and `husky`) updates into one PR.
3. Use `chore(deps)` as the commit prefix in both blocks.

No dependency versions change here; stale PRs #190–#193 are closed.

## Acceptance

- [x] `dependabot.yml` parses as YAML and has no reference to a missing branch
- [x] Monthly block yields one grouped `@types` PR (config reviewed against
      dependabot `groups` syntax)
- [x] `pnpm lint` green
- [x] No source, dependency or lockfile changes

## Notes

- Conflicted dependabot PRs never run CI: GitHub cannot build the
  `refs/pull/N/merge` ref, so no `pull_request` workflow starts.
- #191 (`@types/send` 0.17 → 1.2) was also semantically wrong: types 1.x
  describe `send` 1.x, while express resolves `send` 0.18.

## Result

Merged in PR #241. The weekly block now uses `develop`, the monthly
`husky`/`@types/*` block emits one grouped `dev-types` PR, and both use the
`chore(deps)` prefix. Stale #190–#193 are closed; the next monthly run is the
first live validation of the new config.
