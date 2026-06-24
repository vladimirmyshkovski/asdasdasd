# Task #81: Prevent Task Lifecycle Check first-push failure

**Status**: In Progress
**Branch**: `feature/81-lifecycle-check-docs-fix`
**Discovered during**: PR #28 (task #80) — 2026-06-24

---

## Description

The `Task Lifecycle Check` workflow (`.github/workflows/dev.yml`)
reads `github.event.pull_request.body` — a **snapshot at event time**.
Editing the PR body afterwards (`gh pr edit`, `gh api PATCH`,
`gh run rerun`, `gh pr close/reopen`) does NOT trigger a new workflow
run with the updated body.

Only a new git push does.

**Result**: Every fresh PR fails this check on first run. Wasted:
~15-30 min of GitHub Actions compute per PR (lint + build × 3-5 reruns).
PR #28 took 8 attempts to pass — ~27 min for what should be 30 sec.

## Approach (docs + workflow)

### 1. Documentation (this PR)
Teach every future agent the gotcha BEFORE they create their first PR:
- `CONTRIBUTING.md` §2.5 — new "Common Pitfall" sub-section
- `.github/PULL_REQUEST_TEMPLATE.md` — Reference checkbox
- `AGENTS.md` Known issues table — new row
- All 3 files reference `.omo/notepads/task-lifecycle-check-gotchas/issue.md`

### 2. Workflow fix (follow-up PR, scope-gated)
Read PR body via `gh api` instead of event snapshot — so reruns use
current body. Requires adding `pull-requests: read` to the workflow's
`permissions:` block. Tracked as separate task to allow scope review.

## Acceptance criteria

- ✅ CONTRIBUTING.md §2.5 contains Common Pitfall sub-section
- ✅ PULL_REQUEST_TEMPLATE.md contains Reference checkbox
- ✅ AGENTS.md Known issues table contains Lifecycle Check row
- ✅ All 3 files reference the notepad
- ✅ No existing content deleted (additive only)
- ✅ Conventional commit format

## Notes

- Original failure timeline: `.omo/notepads/task-lifecycle-check-gotchas/issue.md`
- Plan: `.omo/plans/lifecycle-check-docs-fix.md`
- PR #28 (where this was discovered): task #80
