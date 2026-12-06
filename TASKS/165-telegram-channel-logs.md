# Task #165: Telegram channel log cleanup + deprecation headers

**Status**: In Progress
**Branch**: `fix/165-telegram-channel-logs`
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §7/§14

---

## Description

`TelegramChannelService` still wrapped list/count in try/catch and logged errors with
`console.error`, duplicating the error path and bypassing structured logging. Legacy auth
endpoints carried only JSDoc `@deprecated`; clients could not see a runtime deprecation
signal.

## Changes

- `channel.service.ts`: list/count now use the same `parseGRPCResponse` + `BadRequestException`
  pattern as the other methods; removed `console.error` and `GraphQLError` wrapper.
- legacy auth `sendCode`/`verify`: `Deprecation: true` response header +
  `@ApiOperation({ deprecated: true })` in Swagger.
- No behavior change for successful calls.

## Acceptance

- `pnpm --filter @kvads/api-gateway lint` + tsc clean.
- CI e2e green (expected 188/5/0).
