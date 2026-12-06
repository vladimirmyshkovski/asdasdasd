# Task #165: Telegram channel log cleanup + deprecation headers

**Status**: Done
**Branch**: `fix/165-telegram-channel-logs` (merged, PR #207, squash `71b20a4dc`)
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

## Done (2026-12-06)

- Merged via PR #207 (squash `71b20a4dc`); CI e2e green.
- Telegram gateway 83 → **85/100, production-ready**.
