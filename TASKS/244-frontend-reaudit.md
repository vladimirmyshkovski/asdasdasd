# Task #244: frontend readiness re-audit (site + app)

**Status**: In Progress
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

## Non-goals

- Implementing the remaining T3 items (nonce CSP, field CWV, visual
  regression, prerender, authenticated Lighthouse).
- Touching `apps/frontend/publications` or any backend domain score.
