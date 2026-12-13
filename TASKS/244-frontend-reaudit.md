# Task #244: frontend readiness re-audit (site + app)

**Status**: Done
**Branch**: `docs/244-frontend-reaudit`
**Source**: readiness T3 — five items closed in #234–#241 left the scoreboard
(`docs/PRODUCTION_READINESS.json`) pointing at 2026-12-10 audit docs and
T3 lists that still contain finished work.

## Problem

The scoreboard says site 90 with "Lighthouse CI and field Core Web Vitals"
and "Sentry" open, and app 89 with "~75 astro-check type errors" and "Sentry"
open. All four are merged (#236 LHCI, #239 site e2e, #240 Sentry,
#234 app type-check, #235 app a11y lint). A stale scoreboard overstates the
remaining work and hides what is actually left.

## Plan

1. Re-score both apps against
   [`FRONTEND_READINESS.md`](../CHECKLISTS/FRONTEND_READINESS.md) using the
   merged artifacts, not the old audit text.
2. Write `docs/audits/frontend-reaudit-2026-12-13.md` with the §1-12 table,
   the closed items and the honest remainder.
3. Update `docs/PRODUCTION_READINESS.json` (score, `t3_backlog`,
   `last_audit`, `audit_doc`) and the markdown mirror + changelog.

## Done criteria

- Every claimed point maps to a merged PR or a repo-verifiable artifact.
- `pnpm readiness:check:ci` green (no score regression vs `develop`).
- Remaining T3 items are the ones with no merged change, with their real
  point value.

## Result (PR #294, squash `4fa3472a9`)

- `docs/audits/frontend-reaudit-2026-12-13.md` — §1-12 tables for both apps
  with the evidence behind every point.
- `docs/PRODUCTION_READINESS.json` — site **90 → 94**, app **89 → 92**;
  `last_audit` 2026-12-13, `audit_doc` → the new re-audit, T3 pruned to
  nonce CSP (both), field CWV (site), authenticated Lighthouse (app),
  visual regression (both), prerender/CDN (site), screen-reader pass (app).
- `docs/PRODUCTION_READINESS.md` — frontend rows and changelog corrected
  (the mirror had drifted: site still said 88 after #225 took the JSON to 90).
- `pnpm readiness:check:ci` green locally. The CI gate for this PR was
  cancelled after the runner stalled on `pnpm install` (see
  `docs/KNOWN_ISSUES.md` §25) — the PR touches docs and the readiness JSON
  only, and that is exactly what the local check runs.

## Non-goals

- Implementing the remaining T3 items (nonce CSP, field CWV, visual
  regression, prerender, authenticated Lighthouse).
- Touching `apps/frontend/publications` or any backend domain score.
