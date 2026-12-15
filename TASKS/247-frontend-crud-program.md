# Task #247: frontend CRUD program — flat URLs, one pattern, every entity

**Status**: In Progress
**Branch**: —
**Source**: the channel pages (#246) showed the pattern is hand-rolled per
entity; the CMS routes nest four ids deep; one list exists on several levels.

## Problem

1. **URLs encode the whole ancestry.** A leaf route is four UUIDs:
   `/cms/plans/<uuid>/publications/<uuid>/orders/<uuid>/executions/<uuid>`
   — 144 characters of ids alone. The same page is reachable only through the
   full chain.
2. **Lists are duplicated by level.** "Publications of this app" and
   "publications of this channel" need separate pages despite one table.
3. **Every CRUD is written from scratch** and diverges: some don't validate,
   don't redirect after POST, don't handle a missing record, mix `Layout` and
   `Dashboard`, or are placeholders that silently redirect.
4. **Backend gaps hide behind placeholders** (`deleteRole`, `revokeInvitation`,
   `updateTelegramApp`, bot CRUD, invoice/order/execution update+delete).

## Decisions (to approve before phase 1)

- **A. Tenant is the session, not a URL segment.** The organization comes from
  the JWT (`account`) and `getCurrentAccount`; no `/{organizationId}` prefix.
  `/organizations/[orgId]` stays as the card of the org being viewed, never as
  a parent of other entities. A multi-org switcher is a separate concern.
- **B. One canonical URL per entity.** `/telegram/channels/<id>`,
  `/cms/publications/<id>`, `/cms/executions/<id>`. Details never nest; the
  parent is resolved from data and shown as a breadcrumb/link.
- **C. Lists are filters, not levels.** One list route per entity, filters in
  the query string: `/cms/publications?channel=<id>&plan=<id>&status=draft`,
  `/cms/executions?order=<id>`. The same table component serves every context.
- **D. At most one id per URL.** Nested ids are replaced by query filters.
  Slugs are a public-site concern; in this admin app one UUID is enough.
- **E. Old deep routes are deleted, not redirected.** The app has not been in
  production, so there is no traffic to preserve: the phase removes the old
  pages and updates every link in the same PR. No 301 layer.
- **F. Mutations swap the content region, not the page.** Every page renders
  its body through one `<Entity>Page.astro` component inside
  `<div id="main-content">`. Forms post with `hx-post` to a
  `<route>/partial` fragment route that renders the **same component** without
  a layout (`export const partial = true`) and is swapped into
  `#main-content` with `hx-target="#main-content" hx-swap="outerHTML"`. The
  sidebar, header and footer never reload. Create/update/delete replies set
  `HX-Push-Url` to the canonical page; the fresh component carries an inline
  `Alert` with the result. The same POST on the full-page route stays as the
  no-JS fallback and redirects as before.

  Why two routes: Astro's `partial` export is static per route and cannot be
  toggled per request, and a non-partial page always gets a doctype plus
  injected head content — which must not be swapped into a page. The mutation
  functions live in `server/<entity>.ts` and are called by both routes, so the
  duplication is the 3-line handler, not the logic.

## The pattern (one PR per entity)

1. `src/utils/<entity>-form.ts` — pure validation, unit tested (as in #246).
2. `src/server/<entity>.ts` — `loadOne(id)`, `loadList(filters)`; typed,
   returns `null` → 404 instead of a stack trace.
3. `<Entity>Form.astro` — create/update modes, field errors, form-level error.
4. Routes: list (`?filters`), `create` (GET/POST), `[id]` (card),
   `[id]/update` (GET/POST), `[id]/delete` (GET/POST), plus one
   `<route>/partial` fragment route per mutating group (decision F).
5. After POST: the fragment route returns the refreshed `#main-content` and
   `HX-Push-Url`; the full-page route redirects. Never render a POST response
   as a page.
6. Actions the user cannot perform: the frontend does not know the role's
   permissions (`AccountModel` has none) — see the backend prerequisites.

### Shared kit (phase 0)

Only what two entities actually repeat: `src/server/session.ts`
(`getToken`, `isHtmx`), `components/base/FormField.astro`,
`components/base/Alert.astro`, `components/base/EmptyState.astro`, and the
`<Entity>Page.astro` convention (decision F). Tables and cards stay per
entity. The first adopter is the walking skeleton: `cms/publications`
(list with `?channel=&plan=&status=`, card, CRUD, fragment route) — it is the
deepest nesting today and proves the contract end to end.

## Entity matrix

| Entity | Backend C/R/U/D | Frontend today | Action |
|---|---|---|---|
| Organization | ✅ / ✅ / ✅ / soft-delete | list, create, card, update, delete | flatten `[orgId]/teams`; quality pass |
| Team | ✅ / ✅ / ✅ / ✅ | full CRUD | flatten to `/teams?org=` |
| Member | via invite / ✅ / ✅ / ✅ | list, card, update, delete | filters `?org=&team=` |
| Invitation | ✅ / ✅ / — / **no revoke** | list, create, card, accept, placeholder | backend `revokeInvitation` |
| CustomRole | ✅ / ✅ / ✅ / **no delete** | list, create, card, update, placeholder | backend `deleteRole` |
| ApiKey | ✅ / ✅ / — / revoke | **none** | new `/api-keys` (list/create/revoke) |
| TelegramApp | ✅ / ✅ / **no update** / ✅ | list, create, card, delete, verify, deactivate | backend `updateTelegramApp` |
| TelegramChannel | ✅ / ✅ / ✅ / ✅ | CRUD (#246) | flat already; filters `?app=` |
| TelegramBot | **no GraphQL** | stub using `AppTable` | backend first, then CRUD |
| Plan | ✅ / ✅ / ✅ / ✅ | CRUD nested under channel? | `/cms/plans`, `?channel=` |
| Publication | ✅ / ✅ / ✅ / ✅ | CRUD + publish | `/cms/publications`, `?channel=&plan=&status=` |
| Order (views/joins/emojis) | ✅ / ✅ / — / — | list, create, card, executions | `/cms/orders?publication=` |
| Execution | ✅ / ✅ / — / — | list, create, card | `/cms/executions?order=` |
| Invoice (EVM) | ✅ / ✅ / — / — | list, create, card | read-only UI is honest; backend for U/D |
| Wallet / ledger | R only | — | view page when asked |
| Media | presigned put/get | — | upload in forms, no own CRUD |

## Phases

0. **Foundation** (1 PR): this plan approved; `session.ts` + `FormField` /
   `Alert` / `EmptyState`; redirect table; `APP.md` IA section "URL contract".
1. **Telegram** (1–2 PRs): #246 merged; apps `update` after the backend
   mutation; `?app=` filter on the channel list; bots after backend.
2. **CMS** (2–3 PRs): `publications` and `plans` flat with filters; then
   `orders` and `executions`; 301s from the four-level routes.
3. **Tenancy** (2 PRs): `teams`, `members`, `customroles`, `invitations` flat
   with `?org=` filters; `revokeInvitation` / `deleteRole` after the backend.
4. **Payments + API keys** (1–2 PRs): invoice card polish; `/api-keys`;
   invoice U/D after the backend.
5. **Cleanup** (1 PR): delete placeholders and dead components
   (`ChannelTableRom`, `AppTable` stub), remove the deleted-route leftovers.

Estimated 8–10 PRs, each ≤ 5 files where possible.

## Progress

| Slice | PR | State |
|---|---|---|
| Publications list + fragment contract | #297 | merged `b1080a256` |
| Publication create/update/delete, nested pages deleted | #298 | merged `950c4d9b3` |
| Plans with `?channel=` | #299 | merged `4c0ba27c7` |
| Teams with `?org=`, `getTeamById`, `TeamModel.slug/isPublic` | #300 | merged `9aa38a323` |
| Orders/executions flat (`?publication=`, `?order=`) | #301 | merged `c0e117609` |
| Members / custom roles / invitations, backend gaps first | #302, #303 | merged `b29914641`, `bd0f020ac` |
| API keys, invoice polish | #304 | merged `8d5fa8860` |

Backend fixes landed with these slices: `listTeamsByOrgId` returned the slug
in `id`, `TeamModel` dropped `slug`/`isPublic`, and `getTeamById` appeared in
GraphQL. `PublicationActionOrder` is abstract, so `getPublicationById` now
selects `__type__`, exposes `kind` (Emojis / Joins / Views), and
`getPublicationOrderById` resolves any order id through the three typed
lookups. The auth gaps became #302: `MemberModel` stopped declaring fields the
resolver never filled, `InvitationModel` dropped the phantom `status`/`role`,
`getRole`/`deleteRole`/`getInvitation`/`revokeInvitation` are in GraphQL,
`acceptInvitation.edgeql` compiles under `@gel/generate`, and the duplicate
`dbqueries/role/getCustomRoleById.edgeql` was removed (it silently dropped
`organization` from the generated query and broke REST role PATCH/DELETE).
`generate:edgeql:queries` works again without hand patches.

Remaining: phase 5 — `/telegram/bots` is still a placeholder that reuses
`AppTable` (the apps list) instead of bots; it needs api-gateway bot queries
first. `ChannelTableRom.astro` and `AppTable.astro` are live components (the
channel row and the apps table); only the `Rom` name is a typo. Plus the
backend prerequisites below.

## Backend prerequisites (separate tasks)

- `updateTelegramApp`.
- TelegramBot queries/mutations.
- `autoImportEnabled` in `getTelegramChannelById` + gateway model (follow-up
  of #243) so the channel has a real update.
- Invoice update/delete; order/execution update and cancel.
- Role/permissions in `getCurrentAccount` so the UI can hide forbidden actions
  instead of showing a 403.

## Risks

- Every table/card links to the old paths — updating `href`s and deleting the
  old pages belongs to the same phase, not an afterthought (no redirects to
  catch mistakes, by decision E).
- Multi-org membership has no switcher today; decision A assumes the session
  org is the working context. Needs a check in phase 3.
- CMS pages share data loaders with the api-gateway resolvers only through
  GraphQL; moving URLs must not change query shapes (no codegen churn).
- Lists load the first 50 rows (`?offset=` later): the old pagination was
  never wired (offset came from nowhere), so it was removed in the first
  slice. Pagination belongs to the kit once a list actually needs it.

## Done criteria for the program

- No route contains more than one id.
- Every supported entity has list / create / read / update / delete built from
  the shared pattern; unsupported verbs are absent, not silent redirects.
- `docs/frontend/APP.md` route tables match `src/pages` after each phase.
- `pnpm --filter @kvads/app test|check|lint|build|check:bundle` green per PR.

## Non-goals

- Public site, i18n, nonce CSP, HTMX beyond the existing fragments.
- Rewriting the admin app off Astro.
