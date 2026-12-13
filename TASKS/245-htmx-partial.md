# Task #245: HTMX fragment contract in app + working add/delete of public channels

**Status**: Done
**Branch**: `feature/245-htmx-partial`
**Merged**: PR #295 → `develop` `8342d489a` (squash, 2026-12-14)
**Source**: the app is meant to be static pages + HTMX fragments, but the only
fragment route is broken and its "contract" does not exist in Astro.

## Problem

`pages/telegram/apps/[id]/public-channels/partial.astro` is the single fragment
route. It cannot be trusted:

- `export const partial = true` is a no-op — Astro 7.5.1 has no `isPartial` /
  `Astro.partial` API. The fragment works only because the page imports no
  layout; the docs claim the flag is an "Astro convention".
- `publicChannels.filter((channel) => channels?.filter(...))` returns arrays,
  which are always truthy: neither filter does anything.
- `publicChannels[0].username` throws when every admined channel is already
  added, and the computed `key` / `b` are never used.
- Add and Delete submit the same form and both call `createTelegramChannels`;
  `deleteTelegramChannelById` exists but the page never lists the channels that
  were added, so there is nothing to delete.
- The full page `public-channels/index.astro` duplicates the POST logic for a
  single `username` that no form sends.
- `Layout.astro` loads hyperscript on every page; zero `_=` attributes in `src`.
- No test covers the fragment exchange or the route contract.

## Plan

1. `src/utils/public-channels.ts` — pure helpers: `notAddedYet(admined, added)`
   and `picked(formData, prefix)`; unit tests incl. empty lists.
2. `src/utils/public-channels.server.ts` — one loader used by both routes:
   app, admined channels, channels already added to the app.
3. Fragment route: handle `intent=add|delete`, re-render from a fresh load,
   drop the dead flag and dead code; a static test asserts the route stays
   layout-free (the real contract).
4. Table: two lists (available / added) with `hx-target="#public-channels"`,
   `Add selected` / `Delete selected`, select-all via event delegation (htmx
   replaces the DOM node).
5. Full page: render the same table, delete the duplicate POST handler.
6. `Layout.astro`: drop the unused hyperscript CDN tag.
7. Docs: correct `APP.md` (flag, htmx version, route table, limitation list)
   and the `Astro.self` claim in `FRONTEND.md`.

## Done criteria

- Add selected → channels appear in the "added" list; Delete selected → they
  disappear; empty lists do not crash.
- `pnpm --filter @kvads/app test`, `check`, `build`, `check:bundle` green.
- No `export const partial`, no hyperscript, no duplicate POST handler.
- Docs describe what the code actually does.

## Non-goals

- Migrating other pages to HTMX, vendoring htmx/removing the CDN, nonce CSP.
- `apps/frontend/publications` (deprecated) and `apps/frontend/site`.
