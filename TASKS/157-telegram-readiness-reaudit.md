# Task #157: Telegram readiness re-audit

**Status**: Done
**Branch**: `docs/157-telegram-readiness-reaudit` (merged, PR #196, squash `cd9a21ef3`)

---

## Description

`docs/PRODUCTION_READINESS.json` still scores telegram-gateway at 41/100 (3 T1) and
telegram-service at 58/100 (2 T1) from the 2026-08-26 audit. Since then PRs #157-#167, #181, #183,
#186 closed the auth guards, console.log leak, webhook stub decision, proxy env validation,
RpcException translation, endpoint taxonomy, multi-tenancy and orgId call sites. The scoreboard is
stale and no longer tells the real project stage.

Re-run the readiness checklist against the current code, verify each old T1 against the actual
files, and update the machine-readable and human scoreboards with evidence.

## Acceptance Criteria

- Each section re-scored with file evidence; old T1s marked closed or still open with proof.
- `docs/PRODUCTION_READINESS.json` updated (score, status, T1 list, t3 backlog) for
  telegram-gateway and telegram-service.
- `docs/PRODUCTION_READINESS.md` scoreboard and history updated.
- `TASKS/103`, `TASKS/155` cross-references updated where needed.
- `pnpm readiness:check` passes; no unrelated score changes.

## Result (2026-12-06)

- `api-gateway/telegram`: **57 → 67/100**; T1-AG-1 + T1-AG-3 closed, T1-AG-2 re-opened at
  `app.service.ts:267,291`, new T1-AG-4 (createTelegramApp trusts body `organizationId`).
- `telegram-service`: **60 → 68/100**; T1-TS-2 closed, T1-TS-1 PLANNED; 0 open T1.
- New audit: `docs/audits/telegram-readiness-reaudit-2026-12-06.md`.
- Readiness verifier now accepts a removed T1 only when the domain lists it in `t1_closed`
  with `id`, `closed_in`, `evidence`; `pnpm readiness:check` passes (1 expected warning: new T1-AG-4).

## Notes

- Scope: audit + scoreboard only; new fixes go to separate tasks.
- Do not inflate: score only what the checklist sections actually verify.

## Done (2026-12-06)

- PR #196 merged to `develop` as `cd9a21ef3`; Readiness JSON Gate green.
- Follow-ups tracked in the audit: T1-AG-2 (console.log payloads), T1-AG-4 (app tenant
  spoofing), bot controller registration, permission model, DTO refactor, negative e2e,
  service tests.
