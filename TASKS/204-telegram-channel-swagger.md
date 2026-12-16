# Task #204: Telegram channel Swagger coverage

**Status**: Done
**Branch**: `feature/204-telegram-channel-swagger`
**Depends on**: nothing

---

## Problem

`telegram/channel/channel.controller.ts` is the last REST controller in the
telegram domain without `@ApiOperation`: all seven endpoints render in `/api`
with bare method names and no description, while `app`, `proxy` and `legacy`
controllers already document every operation. This is the remaining
telegram-gateway §8 item.

## Scope

`apps/backend/api-gateway/src/telegram/channel/channel.controller.ts` — add
`@ApiOperation({ summary, description })` to:

| Method | Endpoint |
| --- | --- |
| create | `POST /telegram/channels` |
| update | `PATCH /telegram/channels/:id` |
| delete | `DELETE /telegram/channels/:id` |
| list | `GET /telegram/channels` |
| count | `GET /telegram/channels/count` |
| get by id | `GET /telegram/channels/:id` |
| history | `GET /telegram/channels/:id/history` |

Descriptions name the required `TelegramChannel*` permission. No runtime
change: Swagger decorators are metadata only.

## Acceptance

- [x] `pnpm --filter @kvads/api-gateway lint` — green (0 errors, 12 pre-existing warnings)
- [x] `pnpm --filter @kvads/api-gateway build` — green
- [x] every channel endpoint has a summary + description in the controller (7/7)

## Notes

Merged in PR #248 → `7c3a7d223` (2026-12-16).
