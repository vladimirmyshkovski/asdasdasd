# Task #163: Telegram permission model

**Status**: Done
**Branch**: `feat/163-telegram-permissions` (merged, PR #205, squash `364e306ee`)
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §3

---

## Description

Telegram REST controllers had auth guards but no per-resource authorization: any
authenticated caller could read/delete apps and mutate channels. Add Telegram permissions
and enforce them with `PermissionGuard`.

## Changes

- auth-service: `TelegramAppCreate/Read/Update/Delete`,
  `TelegramChannelCreate/Read/Update/Delete` enum values (migrations 00020, 00021).
- Admin role: all 8; Manager: app/channel read + channel create/update.
- api-gateway: `PermissionGuard` on app/channel/proxy/legacy controllers with per-method
  `@RequirePermission`; `PermissionGuard` falls back to JWT `sub`/`account` for
  account/org context.
- Negative e2e: app list with a no-permission key → 403; channel list → 403.
- Local seed Owner/Manager roles updated; `docs/auth/PERMISSIONS.md` updated.

## Acceptance

- `pnpm --filter @kvads/api-gateway lint` + tsc clean.
- CI e2e green (expected 188 passed / 5 skipped) with 403 tests.
- Existing telegram happy paths still pass (Owner sentinel).

## Notes

- Permission migration generated on a temporary Gel 7.1 instance; 00020 adds enum values,
  00021 updates role functions (Gel cannot add+use a value in one migration).

## Done (2026-12-06)

- Merged via PR #205 (squash `364e306ee`); CI e2e green (expected 188/5).
- 8 Telegram permissions + migrations 00020/00021; guards on app/channel/proxy/legacy; 403 tests.
- Gateway readiness 75 → 79 (§3 8→12).
