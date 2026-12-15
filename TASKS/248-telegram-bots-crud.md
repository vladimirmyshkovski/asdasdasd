# Task #248: Telegram bots CRUD (gateway GraphQL + shared-pattern pages)

**Status**: Done
**Branch**: `248-telegram-bots-crud`

---

## Description

`/telegram/bots` is a placeholder that renders the Telegram apps table under a
bots URL. telegram-service and proto already implement `CreateTelegramBot`,
`GetTelegramBotsByAccount`, `GetTelegramBotsCountByAccount` and
`GetTelegramBotById`, and api-gateway has a gRPC client module for them, but no
GraphQL model or resolver exposes any of it. There is no update or delete RPC
and no `TelegramBot*` permission in auth-service, so the entity cannot be
managed from the UI. This task adds the missing backend pieces and rebuilds
`/telegram/bots` on the shared CRUD pattern (decision F of #247).

## Draft Plan

1. `libs/proto/telegram/bot.proto`: add `UpdateTelegramBot` and
   `DeleteTelegramBot` RPCs with request/response/error messages.
2. auth-service: add `TelegramBotCreate/Read/Update/Delete` to the `Permission`
   enum and the Admin/Manager role functions + a backfill migration.
3. telegram-service: `updateTelegramBot.edgeql` (empty name/token keeps the
   current value) and `deleteTelegramBot.edgeql` (soft delete), regenerate
   edgeql queries, extend provider/service/controller/dto, add unit tests.
4. api-gateway: `TelegramBotModel`, `CreateTelegramBotInput`,
   `UpdateTelegramBotInput`, resolver with `TelegramBot*` permissions and
   `organizationId` from args (asserted via `assertPermission` like teams),
   service methods over the existing gRPC client, regenerate `schema.gql`.
5. `libs/gql`: bot query/mutation wrappers + regenerate.
6. frontend app: `utils/bot-form.ts` + test, `server/telegram-bots.ts`,
   `components/telegram/bots/{BotsPage,BotForm,BotFormPage}.astro`,
   `/telegram/bots` routes (`index`, `partial`, `create`, `[id]`,
   `[id]/update`, `[id]/delete`), org selector `?org=` like teams. The bot
   token is write-only: never returned by GraphQL, blank on update keeps it.
7. `docs/frontend/APP.md` rows, `package.json` test list, TASKS progress.

## Notes

Merged in PR #305 → `232d0270a` (2026-12-15).

- The bot token is a secret; it must not appear in the card, list or any
  GraphQL response. Update accepts a new token or keeps the stored one.
- `getTelegramBotById` needs `organizationId` for tenant scoping (existing
  edgeql already filters on it).
