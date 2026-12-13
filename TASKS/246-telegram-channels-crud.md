# Task #246: telegram channels — a working CRUD

**Status**: Done
**Branch**: `feature/246-telegram-channels-crud`
**Merged**: PR #296 → `develop` `884d1795b` (squash, 2026-12-14)
**Source**: the channel pages are a skeleton. Every verb is broken in a way a
user notices, so the page cannot be used to manage channels.

## Problem

- **List** (`channels/index.astro` + `ChannelTable`): the header row sits in a
  ternary that returns a *function* (`channels.length > 0 ? () => <tr>…`), so
  the table renders without `<th>`; the empty state is a `<div>` inside
  `<thead>`. The select-all script targets `#public-channels-table-controls`,
  which does not exist, and there are no bulk actions anyway.
- **Create** (`channels/create.astro`): the gateway hardcodes `title: ''` and
  `about: ''` when it calls `createTelegramChannel`, and Telegram rejects an
  empty channel title — the button cannot create a channel. The form has no
  title/about inputs, calls the public link field "Name", and posts a junk
  `accessHash` (`'TEST ACCESS HASH'`) that the resolver ignores.
- **Validation**: every check in create/update is commented out, `errors` is
  never written, `hasErrors` is therefore always false, and the `catch` only
  logs. The user never sees what went wrong.
- **Update** (`channels/[id]/update.astro`): edits `appId` and `username` as
  free text. The row's `accessHash` belongs to the old app's Telegram session,
  so changing the app silently breaks every later Telegram call; nothing
  redirects on success.
- **Delete** (`channels/[id]/delete.astro`): reads `Astro.params.publicationId`
  (always undefined on this route) and redirects to
  `/telegram/apps/{deletedChannelId}`; the page title says "Delete
  publication".
- **Read** (`channels/[id]/index.astro`): shows only the message history under
  the raw id — no channel fields, no links to messages/plans/edit/delete.

## Plan

1. **Gateway** — `CreateTelegramChannelByIdInput` gains a required `title` and
   a nullable `about`; the resolver forwards them instead of `''`.
   `setAdminedPublicChannels` is exposed as a mutation over the existing RPC:
   "Add selected" on the public-channels page stores channels that already
   exist in Telegram instead of trying to create them (the old call went
   through `channels.CreateChannel` and could only fail). Regenerate
   `schema.gql` + `libs/gql` types.
2. **`src/utils/channel-form.ts`** — `normalizeUsername`, `validateCreate`,
   `validateUpdate` (Telegram username rules: 5–32 chars, starts with a
   letter, letters/digits/underscore; title ≤ 128; about ≤ 255), unit tested.
3. **`ChannelForm.astro`** — one component for both modes: app select (create
   only), username, title, about (create only), field errors, help text.
4. **Create/update pages** — validate → mutate → redirect to the channel on
   success, render field errors and a form-level error on failure.
5. **Update semantics** — the app and the Telegram identity stay as stored;
   only the username can be corrected (`shortcut:` comment). Renaming the
   channel in Telegram needs `channels.EditTitle` in telegram-service.
6. **Delete** — `Astro.params.id`, Dashboard layout, confirm, redirect to the
   list; a missing channel is not an error.
7. **Read** — channel card: username (t.me link), app (link), channelId,
   created; buttons to messages, plans, update, delete.
8. **List** — real `<thead>`, empty state outside the table, drop the dead
   select-all script.
9. **Docs** — `docs/frontend/APP.md` Telegram section.

## Done criteria

- Create produces a channel with the entered title/about (a real Telegram
  channel) and lands on its card.
- `title` is required in the schema — no caller can ask Telegram to create an
  untitled channel.
- Update saves the corrected username and lands on the card.
- Delete removes the channel and lands on the list.
- Empty lists and missing ids render instead of throwing.
- `pnpm --filter @kvads/app test|check|lint|build|check:bundle` green.

## Non-goals

- Renaming/deleting the channel in Telegram, auto-import toggle (needs
  `autoImportEnabled` in the get query and the gateway model — follow-up of
  #243), bulk actions, HTMX on these pages.
