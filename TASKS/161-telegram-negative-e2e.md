# Task #161: Telegram gateway negative e2e

**Status**: Done
**Branch**: `test/161-telegram-negative-e2e` (merged, PR #203, squash `e8f10af9e`)
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §9

---

## Description

The 18 own-method tests are happy-path only. Add negative coverage for auth and validation:
- app: 401 without JWT, 400 invalid phone / unknown field / non-UUID id;
- channel: 401 without API key, 400 non-UUID id;
- proxy + legacy: 401 without JWT, 400 verify without code.

## Acceptance

- 15 negative tests in `test/telegram/telegram-negative.e2e-spec.ts`.
- `pnpm test:e2e:local:teardown` green (expected 184 passed / 5 skipped).
- No product code changes; readiness §9 improves.

## Notes

- Permission model (Telegram* perms) and DTO refactor remain separate T2 work.

## Done (2026-12-06)

- Merged via PR #203 (squash `e8f10af9e`); CI e2e green with 15 new negative tests.
- Telegram gateway readiness 70 → 72.
