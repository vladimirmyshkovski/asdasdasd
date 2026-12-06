# Task #160: Register telegram bot controller + list/count

**Status**: Done
**Branch**: `feat/160-telegram-bot-controller` (merged, PR #202, squash `0bffed7b6`)

---

## Description

`TelegramBotModule` registered no controllers and `TelegramBotController` lacked
`@TelegramBotServiceControllerMethods()`, so all 4 bot own RPCs were unreachable
(`CreateTelegramBot`, `GetTelegramBotById`, `GetTelegramBotsByAccount`,
`GetTelegramBotsCountByAccount`). `GetTelegramBotsByAccount` already had an EdgeQL query;
count had none. This blocked bot e2e.

## Changes

- Register `TelegramBotController` in `TelegramBotModule` + apply the generated controller
  decorator.
- Implement `getTelegramBotsByAccount` (existing EdgeQL query) and
  `getTelegramBotsCountByAccount` (list length shortcut until a count query is regenerated).
- Update `getTelegramBotsByAccount.edgeql` to select `name` for the next regeneration;
  current provider fetches names by id (`shortcut` comment).
- Extend `telegram-own.e2e-spec.ts` with 4 bot tests: create, get, list, count.

## Acceptance

- Bot RPCs respond over gRPC (no UNIMPLEMENTED).
- `pnpm test:e2e:local:teardown` green with 4 new tests.
- `pnpm --filter @kvads/telegram-service lint` + build clean.

## Notes

- `HandleWebhookByBotId` remains a documented PLANNED stub (T1-TS-1).
- Follow-up: regenerate EdgeQL for the count query and remove the N+1 name fetch.

## Done (2026-12-06)

- Merged via PR #202 (squash `0bffed7b6`).
- E2E 169/5/0 (+4 bot tests); bot RPCs no longer UNIMPLEMENTED.
