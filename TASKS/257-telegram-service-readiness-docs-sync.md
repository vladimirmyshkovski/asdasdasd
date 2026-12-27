# Task #257: Sync telegram-service readiness scoreboard (JSON vs MD)

**Status**: Done
**Branch**: `feature/257-telegram-service-readiness-docs-sync`
**Source**: readiness scoreboard drift found after #105.

---

## Problem

`docs/PRODUCTION_READINESS.json` lists `telegram-service` at **86/100,
production-ready, 0 T1** (last audit 2026-12-08) with evidence in the addendum
of `docs/audits/telegram-readiness-reaudit-2026-12-06.md` (TASKS/176 / PR #219
closed §16, §12, §9 and §14, 65 unit tests). The markdown mirror
`docs/PRODUCTION_READINESS.md` still says **68/100** in the TL;DR and
**75/100, NOT production-ready** in the service table, with a stale "1 PLANNED"
note and no 2026-12-08 milestone.

The score is verified by the audit addendum's §1-21 table (`Total 86/100`,
threshold 85). Only the markdown mirror is stale.

## Plan

1. Update `docs/PRODUCTION_READINESS.md` TL;DR: telegram-service → 86/100
   production-ready, 0 open T1 (1 PLANNED: §17 bot webhook stub), list it among
   production-ready services.
2. Update the backend-services table row for `telegram-service` with the
   #176/PR #219 changes and remaining T3/planned gap.
3. Add the 2026-12-08 milestone entry (append-only, newest first).
4. Drop the stale "One domain below threshold: auth at 82/100" line.
5. Verify with `node scripts/readiness-check.js` (JSON unchanged → no score
   changes/regressions).

## Done criteria

- No contradiction between `PRODUCTION_READINESS.json` and
  `PRODUCTION_READINESS.md` for `telegram-service`.
- Every claimed point maps to merged PR #219 / TASKS/176 / audit addendum.
- Docs-only PR with §2.5 + §8 checks; task closed in `develop`.

## Done (2026-12-28)

- Merged via PR #317 (squash `d627ba2fb`). `Task Lifecycle Check (§2.5)`,
  `Readiness JSON Gate` and `Detect changed areas` green; code jobs skipped
  (docs-only).
- Updated `docs/PRODUCTION_READINESS.md` TL;DR, backend-services table
  (`telegram-service` 86/100 production-ready, 2026-12-08), added the
  2026-12-08 milestone, removed stale auth 82/100 lines; `Last updated:
  2026-12-28`. `PRODUCTION_READINESS.json` already matched (86/100) and was
  left untouched.
- `node scripts/readiness-check.js` — 0 regressions, 0 warnings.
