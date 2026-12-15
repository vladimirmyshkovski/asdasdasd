# Task #251: Telegram channel autoImportEnabled end to end

**Status**: Done
**Branch**: `249-telegram-channel-autoimport` (PR #308; number renumbered from #249 after a collision)

---

## Description

The telegram-service already stores `autoImportEnabled` on `TelegramChannel`
and can update it (`setChannelAutoImport`, wired through
`UpdateTelegramChannelById`), but nothing exposes the flag upwards:
`GetTelegramChannelById` does not return it, `TelegramChannelModel` and
`UpdateTelegramChannelByIdInput` in api-gateway have no field for it, and the
channel card/update form cannot show or toggle it. This is the follow-up of
#243 listed as a backend prerequisite of #247.

## Draft Plan

1. proto `channel.proto`: `optional bool auto_import_enabled = 8` on
   `GetTelegramChannelByIdSuccessResponse`.
2. telegram-service: select `autoImportEnabled` in `getTelegramChannelById.edgeql`,
   regenerate edgeql queries, extend the get dto; the update path already
   handles the flag via `setChannelAutoImport`.
3. api-gateway: `TelegramChannelModel.autoImportEnabled` and
   `UpdateTelegramChannelByIdInput.autoImportEnabled` (nullable bool), pass it
   through the resolver/service; regenerate `schema.gql`.
4. `libs/gql`: select `autoImportEnabled` in `getTelegramChannelById`.
5. frontend app: show the flag on the channel card and add the checkbox to the
   channel update form (`ChannelForm`/`ChannelFormValues`), send it in the
   update mutation.
6. `docs/frontend/APP.md`, tests, TASKS progress.

## Notes

Merged in PR #308 → `17fce9f9e` (2026-12-16).

`GetTelegramChannelsByAccount` (the list query) does not need the flag: the
card and the update form read the channel by id.
