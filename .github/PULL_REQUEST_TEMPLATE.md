# Pull Request

## PR Title

**Format**: `{N}: {title}` (e.g., `64: DTO for API Gateway`)

See [TASKS/_WORKFLOW.md](../TASKS/_WORKFLOW.md) for format rules.

---

## Description

<!-- What was done. Link to TASKS/{N}-{slug}.md -->

## Changes

<!-- List of files changed -->

---

## Checklist
<!-- The Task Lifecycle Check (§2.5) requires ONE of these:
     - Closes #N (a tracked task number, e.g. Closes #78)
     - Link to TASKS/*.md file (e.g. TASKS/80-cms-e2e-test-stack.md)
     Without this, the Task Lifecycle Check workflow will FAIL on first push.
     Workflow reads PR body from event snapshot — body edits don't re-trigger CI.
     Only `git push` (new commit) re-triggers. See .omo/notepads/task-lifecycle-check-gotchas/issue.md
-->
- [ ] Closes #N OR TASKS/<file>.md (required for §2.5 Lifecycle Check)
- [ ] Tests added/updated
- [ ] Lint passes
- [ ] Docs updated (if applicable)

---

**Note**: Single-contributor exception: self-merge allowed per [CONTRIBUTING.md](../CONTRIBUTING.md).
