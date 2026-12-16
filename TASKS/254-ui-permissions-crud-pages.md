# Task #254: hide unauthorized CRUD actions across frontend pages

**Status**: Done
**Branch**: `254-ui-permissions-crud-pages`

---

## Description

Only `/telegram/bots` hides actions the session account cannot perform; the
other CRUD pages still render Create/Update/Delete/Cancel/Publish/Revoke buttons
that the backend rejects with 403, and their direct form routes accept a GET.
`getCurrentAccount` already returns `memberships[].permissions` (#250), so the
remaining pages can adopt `hasPermission` and keep the UI honest for
Manager/Accountant/non-owner roles. This closes the last frontend gap of the
#247 CRUD program after #253.

## Draft Plan

1. `src/utils/permissions.ts`: pure `permissionsForOrganization(memberships,
   organizationId)` helper (first membership when no org id) + unit tests;
   `src/server/access.ts`: `loadPermissions(token, organizationId?)` for pages
   without an existing loader.
2. Org-scoped loaders (`teams`, `members`, `roles`, `invitations`, `api-keys`,
   `telegram-bots`) return `permissions` of the selected organization.
3. Auth admin pages: hide Create/Edit/Delete/Revoke/Change role/Invite by
   `OrgChangeRoles`, `OrgRemoveMember`, `OrgInvite`, `ApiKeyManage`; redirect
   direct create/update/delete/revoke routes without the permission.
4. Telegram pages: hide Create/Update/Delete and app activate/send/verify
   actions by `TelegramApp*`/`TelegramChannel*`; redirect direct routes.
5. CMS pages: hide Create publication/plan/order/execution (`CmsPostCreate`),
   Update/Cancel/Edit (`CmsPostUpdate`), Delete (`CmsPostDelete`), Publish
   (`CmsPostPublish`) on lists/cards; redirect direct route access without the
   permission. Orders/executions card routes from #253 follow the same rule.
6. `docs/frontend/APP.md` notes the permission-aware actions and redirects;
   TASKS progress.

## Notes

Merged in PR #312 → `3e67c1410` (2026-12-16).

- Permission mapping mirrors the gateway resolvers/decorators:
  `CmsPost*`, `TelegramApp*`, `TelegramChannel*`, `OrgChangeRoles`,
  `OrgRemoveMember`, `OrgInvite`, `ApiKeyManage`; `Owner` implies everything.
- Sessions without an `?org=` filter use the first organization membership,
  matching the gateway's primary-organization fallback.
- Backend 403 stays the real guard; the UI hides and redirects as a courtesy.
