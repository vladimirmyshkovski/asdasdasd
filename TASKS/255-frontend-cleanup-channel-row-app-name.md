# Task #255: frontend cleanup — ChannelTableRow rename, drop ignored TelegramApp name

**Status**: Done
**Branch**: `feature/255-frontend-cleanup-channel-row-app-name`

---

## Description

Phase 5 cleanup of the #247 frontend CRUD program. Two leftovers make the
channel/app pages read wrong: the channel table row component is misnamed
`ChannelTableRom.astro` (imported as `ChannelTableRow`), and the create
TelegramApp form asks for a `name` that the proto/service never stores —
`CreateTelegramAppRequest` has no such field and `TelegramAppModel` has no
`name`, so whatever the user types is silently dropped while the REST DTO
requires it.

## Draft Plan

1. Rename `components/telegram/channels/ChannelTableRom.astro` to
   `ChannelTableRow.astro`, update the import in `ChannelTable.astro`, the
   `docs/frontend/APP.md` component list and the #247 note.
2. Drop `name` from `CreateTelegramAppInput` (gateway GraphQL model + REST DTO),
   regenerate `schema.gql` and `@kvads/gql`, remove the field from
   `AppForm.astro` and `pages/telegram/apps/create.astro`.
3. Update gateway e2e payloads that sent `name` to create an app; the REST
   "unknown field" test can use a different unknown key.

## Notes

Merged in PR #313 → `a97ce21f0` (2026-12-17).

- Proto `CreateTelegramAppRequest` and `TelegramAppModel` already omit `name`,
  so this only removes a dead input that misleads the user.
