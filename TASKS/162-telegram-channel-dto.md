# Task #162: Telegram channel DTO validation

**Status**: Done
**Branch**: `test/162-telegram-channel-dto` (merged, PR #204, squash `6359cebf8`)
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §6

---

## Description

`TelegramChannelController` accepted raw proto interfaces as `@Body()` for create/update,
so the global `ValidationPipe` could not validate or reject unknown fields. Add class-validator
DTOs with Swagger metadata.

## Changes

- `CreateTelegramChannelDto`: appId UUID, username/title/about strings with max length.
- `UpdateTelegramChannelDto`: id/appId UUID, username, raw, selected, channelId, accessHash.
- Controller uses the DTOs; organizationId stays injected from the API-key context.
- Negative e2e: create without appId → 400; update without required fields → 400.

## Acceptance

- `pnpm --filter @kvads/api-gateway lint` + `tsc` clean.
- CI e2e green (expected 186 passed / 5 skipped).

## Notes

- Permission model and `getTelegramServiceError`/firstValueFrom cleanup remain T2.

## Done (2026-12-06)

- Merged via PR #204 (squash `6359cebf8`); CI e2e green (expected 186/5).
- Gateway readiness 72 → 75 (§6 +3).
