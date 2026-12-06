# Task #170: Telegram-service provider tests + orgId validation

**Status**: In Progress
**Branch**: `test/170-telegram-provider-tests`
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §3/§9

---

## Description

Two gaps: app/channel DB providers had no unit tests; inter-service `organizationId` was
passed straight to EdgeQL `<uuid>` casts with no format validation.

## Changes

- `app/provider/db.provider.spec.ts` — create delegation, count null→0, update dispatch
  (session/password/phoneCodeHash/active), no-field → null.
- `channel/provider/db.provider.spec.ts` — account list, count null→0, update/delete,
  create delegation.
- `OrganizationIdGuard` registered as `APP_GUARD`: rejects non-empty malformed
  `organizationId` with gRPC `INVALID_ARGUMENT`; missing/empty stays handler-defined.
- Guard spec: valid UUID, missing, malformed.

## Acceptance

- `pnpm --filter @kvads/telegram-service test` → 7 suites / 27 tests.
- Build + lint clean.
- CI e2e green (expected 188/5).
