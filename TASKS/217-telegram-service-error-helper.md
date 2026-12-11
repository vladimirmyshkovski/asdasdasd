# Task #217: telegram-gateway §2 — unified `getTelegramServiceError()` helper

**Status**: In Progress
**Branch**: `feature/217-telegram-service-error-helper`
**Source**: `docs/PRODUCTION_READINESS.json` → telegram-gateway `t3_backlog` §2; `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §2 ("no `getTelegramServiceError()` helper; no per-domain error mapping").

---

## Problem

The telegram gateway has no unified error-mapping layer. Only the `app`
subdomain has a local helper (`app.helper.ts` → `getTelegramAppServiceError`),
and it is `app`-specific: it maps three codes, hard-codes the messages, and
returns `BadRequestException` even for a "does not exist" code.

Every other telegram subdomain throws raw exceptions:

- `channel.service.ts` — 8 sites throw `new BadRequestException(error.message)`
  or `new BadRequestException()` with **no message at all**, so a missing
  channel, a forbidden channel and an upstream failure are all reported to the
  caller as a generic 400.
- `channel.resolver.ts` — 3 sites throw `new GraphQLError(error.message)` and
  2 sites throw `new GraphQLError('')` (empty message → the client sees a
  blank error).
- `app.service.ts` — `getAdminedPublicChannelsById` throws
  `new BadRequestException()` with no message.
- `auth.service.ts` / `legacyauth.service.ts` — 6 sites throw `new Error()`
  with **no message**, which the global filter surfaces as an opaque 500.

The proto contracts already carry precise machine-readable codes
(`TelegramAppServiceErrorCode`, `TelegramChannelServiceErrorCode`,
`CreateTelegramBotErrorCode`, `GetTelegramBotByIdErrorCode`,
`SendCodeByAppIdErrorCode`, `VerifyCodeByAppIdErrorCode`) — the gateway just
throws them away.

## Scope

- New `apps/backend/api-gateway/src/telegram/telegram-error.helper.ts` with
  `getTelegramServiceError()` — one mapping point from the telegram proto
  error codes to a NestJS HTTP exception.
- Per-domain code tables (app / channel / auth / bot) built on the proto
  enums; no proto changes.
- Status mapping (REST surface, where a controller exists):
  not-found → 404, permission/forbidden → 403, conflict/already-exists → 409,
  invalid → 400, unknown → 502. The original proto message is preserved for
  every code; unknown/unmapped codes fall back to 502 with the original
  message.
- GQL surface keeps `GraphQLError` with the mapped message.
- Replace the raw throws in `channel.service.ts`, `channel.resolver.ts`,
  `app.service.ts`, `auth.service.ts`, `legacyauth.service.ts`.
- Successful paths are not touched.

## Acceptance

- [ ] `pnpm --filter @kvads/api-gateway lint` — green
- [ ] `pnpm --filter @kvads/api-gateway test` — green (helper unit spec)
- [ ] `pnpm --filter @kvads/api-gateway build` — green
- [ ] unit spec covers code → status/message mapping and the unknown-code
      fallback
- [ ] readiness JSON/MD updated for the telegram-gateway domain only
