# Task #112: Production-Readiness CLI verifier + CI gate

**Status**: In Progress
**Branch**: `feature/112-readiness-cli-ci-gate`

---

## Description

JSON scoreboard (`docs/PRODUCTION_READINESS.json`) is the machine-readable source of truth for production readiness (Tier system — T1 BLOCKING / T2 SCORED / T3 TRACKED, added 2026-08-06). Today nothing enforces it: PRs can lower a domain score, remove a T1 blocker without justification, or regress production-readiness silently. Add a CLI verifier (`scripts/readiness-check.js`) that diffs `docs/PRODUCTION_READINESS.json` against `origin/develop` and exits non-zero on regression (T1 removed, score dropped). Wire it into a new CI workflow (`.github/workflows/readiness.yml`) that runs on PR + push to `develop`/`master`. Also reconcile `TASKS/INDEX.md` drift — files `#100`, `#101`, `#131`, `#132`, `#133`, `#134`, `#135`, `#137` exist in `TASKS/` but are missing from `INDEX.md` kanban board (Task Lifecycle Check requires file, but kanban board was never updated).

## Draft Plan

**Single PR on `feature/112-readiness-cli-ci-gate` from `develop`. 6 files:**

1. `TASKS/112-readiness-cli-ci-gate.md` (this file)
2. `TASKS/INDEX.md` — add `#112` to `## In Progress`; reconcile drift (#100, #101 → In Progress; #131, #132, #133 → Backlog; #134, #135, #137 → Done)
3. `scripts/readiness-check.js` — Node CommonJS, no deps (uses `node:fs` + `node:child_process` for `git show`). Reads `docs/PRODUCTION_READINESS.json`, diffs against `origin/develop` JSON (fetched via `git show origin/develop:docs/PRODUCTION_READINESS.json`), fails on T1 removed / score dropped / JSON malformed. Exit codes: `0` pass, `1` regression, `2` malformed, `3` git baseline unavailable.
4. `package.json` — add `"readiness:check": "node scripts/readiness-check.js"` + `"readiness:check:ci": "node scripts/readiness-check.js --ci"` scripts
5. `.github/workflows/readiness.yml` — runs on `pull_request` + `push: [develop, master]`; calls `pnpm readiness:check:ci`; non-zero exits block PR merge
6. `docs/PRODUCTION_READINESS.md` — append "How to verify locally + in CI" section + CLI exit code table

**v1 logic:**
- New T1 added in PR → warning (exit 0, "audit expansion")
- T1 removed in PR → fail (exit 1, "needs justification in PR body")
- score dropped in PR → fail (exit 1, "regression")
- score same/raised → pass
- JSON malformed / missing → exit 2

**Plan file:** `.omo/plans/112-readiness-cli-ci-gate.md` (approved 2026-08-06)

## Notes

- Tier system (`docs/CHECKLISTS/SERVICE_READINESS.md` → "Tier System added 2026-08-06") defines T1/T2/T3 — verifier implements the T1-changed + T2-score-changed contract.
- `docs/PRODUCTION_READINESS.json` is the source of truth. `docs/PRODUCTION_READINESS.md` is human-readable mirror. Both must stay in sync; verifier reads JSON only (faster, machine-readable, single source).
- Drift reconciliation: `TASKS/100-fix-dockerfile-builds.md` and `TASKS/101-fix-gql-stale-error-loading-refs.md` are **In Progress** (their own PRs are open). `TASKS/131-cms-audit-closure-batch.md`, `TASKS/132-geldata-gel-upstream-issue-filing.md`, `TASKS/133-throttler-scoped-providers-refactor.md` are **Backlog**. `TASKS/134-auth-audit-closure-batch.md` (PR #128, merged), `TASKS/135-section10-cve-audit.md` (PR #129, merged), `TASKS/137-permission-model-refactor.md` (PR #130, merged) are **Done**.
- Replaces the need for a future gRPC checklist (TASKS/107) — verifier is service-agnostic, only requires JSON + git baseline.
