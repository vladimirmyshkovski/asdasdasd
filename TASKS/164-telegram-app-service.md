# Task #164: Telegram app service error helper + parseGRPCResponse

**Status**: Done
**Branch**: `refactor/164-telegram-app-service` (merged, PR #206, squash `5aa00a1af`)
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §2/§12

---

## Description

`TelegramAppService` used raw `Observable` + `firstValueFrom` in every method and mapped
gRPC errors ad hoc (`GraphQLError`, `BadRequestException`, `throw new Error`). Introduce one
error helper and use `parseGRPCResponse` consistently.

## Changes

- `app.helper.ts`: `getTelegramAppServiceError` maps
  `TelegramAppServiceErrorCode` → GraphQL/BadRequest; `unwrapTelegramAppResponse`.
- `app.service.ts`: all methods use `parseGRPCResponse` + helper; removed raw
  Observable/firstValueFrom/empty catch.
- telegram-service: count=0 is now a success (`{count:0}`), not UNRECOGNIZED error — new orgs
  must get 0, not 400.
- Swagger `@ApiOperation` on the 5 app REST methods.

## Acceptance

- `pnpm --filter @kvads/api-gateway build` + lint clean.
- `pnpm --filter @kvads/telegram-service build` + lint clean.
- CI e2e green (expected 188/5/0).

## Notes

- Channel service still has its own error mapping/console.error; separate follow-up.

## Done (2026-12-06)

- Merged via PR #206 (squash `5aa00a1af`); CI e2e green.
- Gateway readiness 79 → 83.
