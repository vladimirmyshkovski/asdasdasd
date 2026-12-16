# Task #202: telegram-gateway permission-model negative tests

**Status**: Done
**Branch**: `feature/202-telegram-permission-negative-tests`
**Depends on**: nothing (204 happy paths need a live MTProto session)

---

## Problem

The permission model was audited as a T3 gap: only the two read routes
(`GET /telegram/apps`, `GET /telegram/channels`) had a 403 test. Every mutating
route asserted a `Telegram*` permission with `@RequirePermission`, but nothing
proved that a valid caller without the permission is rejected — the guard could
regress silently.

## Scope

`apps/backend/api-gateway/test/telegram/telegram-negative.e2e-spec.ts` — 403
coverage for every mutating route, using a valid JWT / API key whose role has an
empty permission set:

- `TelegramAppCreate` — `POST /telegram/apps`
- `TelegramAppDelete` — `DELETE /telegram/apps/:id`
- `TelegramAppUpdate` — `POST /telegram/proxy/apps/sendCode/:id`,
  `POST /telegram/proxy/apps/verify/:id`,
  `POST /telegram/auth/legacy/sendCode/:id`,
  `POST /telegram/auth/legacy/verify/:id`
- `TelegramChannelCreate/Update/Delete` — `POST /telegram/channels`,
  `PATCH /telegram/channels/:id`, `DELETE /telegram/channels/:id`

Out of scope: happy paths for auth/legacy/proxy. `sendCode`/`verify` call the
Telegram API with a real MTProto session, so they cannot run in CI; they need a
manual smoke run against a test account.

## Acceptance

- [x] `telegram-negative.e2e-spec.ts` — 403 tests pass (9 new; full suite 22/22, 274 passed, 1 skipped)
- [x] `pnpm --filter @kvads/api-gateway lint` — green (0 errors, 12 pre-existing warnings)
- [x] `pnpm --filter @kvads/api-gateway build` — green

## Notes

Merged in PR #246 → `724fcce29` (2026-12-16).

- Request bodies are intentionally empty: guards run before the validation
  pipe, so a 403 proves the permission gate fired rather than DTO validation.
- Task #201 is reserved for #244's renumbering, hence #202 here.
