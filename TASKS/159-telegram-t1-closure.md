# Task #159: Telegram T1 closure (logs + tenant spoofing)

**Status**: Done
**Branch**: `fix/159-telegram-t1-closure` (merged, PR #201, squash `0f468591a`)
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` (T1-AG-2, T1-AG-4)

---

## Description

Re-audit #157 left two open T1 blockers on `api-gateway/src/telegram/`:

- **T1-AG-2** — `app.service.ts:verifyCodeById` / `deactivateById` log full request payloads
  with `console.log` (PII / auth material in production logs).
- **T1-AG-4** — `POST /telegram/apps` stores `payload.organizationId` from the request body;
  a valid JWT for org A can create an app under org B.

## Acceptance Criteria

- No `console.log` in active telegram gateway code (the commented `updatePostById` block is
  not executed and stays out of scope).
- `createTelegramApp` takes `organizationId` from the JWT `account`, ignoring body value.
- E2E sends a mismatched body `organizationId` and still reads the app via the JWT org
  (regression test for tenant spoofing).
- `pnpm --filter @kvads/api-gateway lint` + build clean.
- `pnpm test:e2e:local:teardown` green.

## Notes

- Bot controller registration/lists are a separate follow-up (`TelegramBotModule` has no
  controller; `getTelegramBotsByAccount` exists, count query does not).

## Done (2026-12-06)

- Merged via PR #201 (squash `0f468591a`).
- E2E 165/5/0; readiness: telegram gateway 70/100, 0 open T1.
