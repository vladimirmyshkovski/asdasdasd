# Task #229: app §12 — `pnpm audit` in a memory-bounded job

**Status**: In Progress
**Branch**: `feature/229-app-dependency-audit`
**Source**: `docs/PRODUCTION_READINESS.json` → app `t3_backlog`
("pnpm audit in a memory-bounded job"); `docs/audits/frontend-app-reaudit-2026-12-10.md`
row 12.

---

## Problem

Nothing in CI looks at published advisories. `pnpm audit --prod` on this
lockfile aborts with a JavaScript heap OOM at the default 4 GB
(`--max-old-space-size` untouched), so it could not simply be added to an
existing job: it would kill the shared self-hosted runner instead of reporting.

## Decision

A separate scheduled workflow (weekly + `workflow_dispatch`) runs
`pnpm audit --prod --audit-level=high` with an explicit
`NODE_OPTIONS=--max-old-space-size=6144`, writes the report to the job summary
and stays advisory: pre-existing advisories are surfaced, not turned into a
permanently red gate on every PR.

## Non-goals

- Fixing the current advisories (dependency upgrades, separate task).
- Auditing dev dependencies.
- Blocking PRs on the audit.

## Validation

- Local `NODE_OPTIONS=--max-old-space-size=6144 pnpm audit --prod --audit-level=high`
  completes (exit 1 on the current advisories, report printed).
- Workflow YAML parses (`python3 -c "import yaml, ..."`).
- `pnpm readiness:check:ci` — no regressions.
