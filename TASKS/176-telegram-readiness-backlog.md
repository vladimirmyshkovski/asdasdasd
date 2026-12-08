# Task #176: Telegram-service readiness backlog (§16, §12, §9) + re-audit

**Status**: In progress
**Branch**: `feature/176-telegram-readiness-backlog`
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §16, §12, §9; `docs/PRODUCTION_READINESS.json` → telegram-service `t3_backlog`

---

## Description

Close the remaining scored gaps in telegram-service in one reviewable unit, then
run a fresh honest audit against the resulting code.

- **§16 gRPC handler hygiene (+1)**: caller-visible failure paths must carry a
  structured gRPC status or an error envelope. Today a missing post/channel in
  proxy handlers throws a raw `Error`, so clients see `INTERNAL` (13) with a
  DB string; an unimplemented RPC is indistinguishable from a crash.
- **§12 channel service split (+2)**: the seven `channel/service/*` classes are
  hard to navigate. Decide keep-vs-merge and document the map, ownership and
  call direction.
- **§9 MTProto tests (+3)**: service-level tests for the proxy paths (live
  Telegram client mocked) — success, provider error and tenant-miss cases.

## Changes

### §16

- `src/common/rpc-error.ts` — `rpcError(message, code)` helper that keeps
  `Error.message` populated for envelope-based callers.
- `channel/service/post.service.ts` — missing post → `NOT_FOUND`, storage
  failures → `INTERNAL` (structured), instead of raw `Error`.
- `channel/service/message.service.ts` — missing channel by username →
  `NOT_FOUND`; unimplemented username-history RPC → `UNIMPLEMENTED`; missing
  client on history-by-id → error envelope.
- `channel/channel.controller.ts` — bad send-message payload (empty/unreadable
  file) → `INVALID_ARGUMENT` before the service call.

### §12

- `docs/telegram/CHANNEL_SERVICE_MAP.md` — ownership map for the seven service
  classes, call direction and the keep/merge decision with rationale.

### §9

- Unit specs with mocked MTProto client/base service for:
  - channel join/leave, channel info, invite (success + Telegram `RPCError`),
  - message forward, send/edit, pin/unpin (success + provider error),
  - post create/update/delete wrapper error mapping.

## Acceptance

- `pnpm --filter @kvads/telegram-service lint/build/test` green.
- Readiness: telegram-service **78 → 84** from the backlog, then a fresh honest
  audit addendum in `docs/audits/telegram-readiness-reaudit-2026-12-06.md`.
