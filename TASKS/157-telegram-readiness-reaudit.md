# Task #157: Telegram readiness re-audit

**Status**: Backlog
**Branch**: TBD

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

## Notes

- Scope: audit + scoreboard only; new fixes go to separate tasks.
- Do not inflate: score only what the checklist sections actually verify.
