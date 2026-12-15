# Task #250: account memberships and permissions in getCurrentAccount

**Status**: Done
**Branch**: `250-account-memberships-permissions`

---

## Description

`getCurrentAccount` returns only `id` and `email`, so the frontend cannot know
which permissions the session account holds in the selected organization and
shows actions that the backend will reject with 403. This is the last UX
backend prerequisite of #247 (role/permissions in `getCurrentAccount`). Extend
the account query with the account's memberships (organization, role,
permissions) and use it on the Telegram bots pages to hide actions the user
cannot perform.

## Draft Plan

1. auth-service: `getCurrentAccount.edgeql` selects `memberships` with
   `organization { id, name }` and `role { id, name, permissions }`;
   regenerate edgeql queries.
2. proto `account.proto`: `AccountMembership` message and
   `repeated AccountMembership memberships = 3` on
   `GetCurrentAccountSuccessResponse`.
3. auth-service `AuthService.getCurrentAccount` maps memberships.
4. api-gateway: `AccountMembershipModel` and `AccountModel.memberships`;
   resolver maps the proto response; regenerate `schema.gql`.
5. `libs/gql`: `getCurrentAccount` selects memberships.
6. frontend: `utils/permissions.ts` (`hasPermission`, Owner sentinel) + tests;
   `loadBots` carries the permissions of the selected organization and
   `BotsPage` hides Create/Edit/Delete the account cannot call.
7. `docs/frontend/APP.md`, TASKS progress.

## Notes

Merged in PR #309 → `92df4d6ff` (2026-12-16).

- `Owner` is a sentinel in the permission model: it implies every permission.
- Other pages can adopt the same helper later; this slice proves the data path
  on `/telegram/bots`.
