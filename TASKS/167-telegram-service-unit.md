# Task #167: Telegram-service bot/post unit tests

**Status**: In Progress
**Branch**: `test/167-telegram-service-unit`
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §9

---

## Description

telegram-service had only config/filter tests. Add unit coverage for the DB-only bot and
post services using mocked database providers (no Gel, no MTProto).

## Changes

- `bot.service.spec.ts` — create/get/list delegation + missing bot.
- `post.service.spec.ts` — create with fileIds, get mapping, count, update + message sync,
  delete.
- Jest: runtime stub for `@apps/.../edgeql/queries`, mappers for proto source and
  gel-module; transform only `.ts` (removes JS warnings).
- `bot.service.ts` imports the DB provider directly (avoids loading Grammy client in tests).

## Acceptance

- `pnpm --filter @kvads/telegram-service test` → 4 suites / 15 tests.
- CI Good.
