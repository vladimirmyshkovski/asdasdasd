# Permissions

Single source of truth for permission names, naming convention, and role mapping. Owned by Task #110 (`TASKS/110-permission-naming-convention.md`).

**Last updated:** 2026-12-06

---

## TL;DR

- **27 permission names** today, defined in `apps/backend/auth-service/dbschema/auth.esdl` as a Gel scalar enum.
- Each name follows `Domain{Verb}{Noun}` PascalCase (no separators). Examples: `OrgInvite`, `BillingView`, `CmsPostCreate`, `TaskModerate`.
- Roles (`apps/backend/auth-service/src/auth/customrole/*`) hold `array<Permission>` — there is no global role, every role is per-organization.
- `Permission.Owner` is a sentinel that matches any permission (no need to enumerate Owner perms).
- Adding a new permission requires an ESDL enum extension + DB migration + role-mapping update + gateway decorator. See "Adding a permission" below.

---

## Naming convention

| Domain  | Verbs currently used                      | Nouns currently used                                    |
| ------- | ----------------------------------------- | ------------------------------------------------------- |
| `Org`   | Invite, RemoveMember, ChangeRoles, View   | Member, Role                                            |
| `Billing` | View, Deposit, Withdraw                  | —                                                       |
| `Cms`   | AppConnect, AppDisconnect, PostCreate, PostDelete, PostRead, PostRestore, PostResend, PostPublish, PostUpdate | Post (umbrella for plan/content/publication/order) |
| `Task`  | Create, Cancel, Moderate                  | —                                                       |
| `Telegram` | Create, Read, Update, Delete           | App, Channel                                            |

**Pattern:** `Domain{Verb}{Noun}` PascalCase, no separators.

**Allowed verbs (extend this list consciously):** Create, Read, Update, Delete, Restore, Publish, Resend, Connect, Disconnect, Invite, Remove, View, Deposit, Withdraw, Moderate, Cancel.

**Avoid:** verbs that overlap (Create vs Connect — pick one per resource), verbs in the imperative that imply state (Toggle, Switch).

## Current permission enum (27)

```edgel
scalar type Permission extending enum<
    Owner,
    OrgInvite, OrgRemoveMember, OrgChangeRoles,
    BillingView, BillingDeposit, BillingWithdraw,
    CmsAppConnect, CmsAppDisconnect,
    CmsPostCreate, CmsPostUpdate, CmsPostDelete, CmsPostRestore, CmsPostPublish,
    CmsPostRead, CmsPostResend,
    TaskCreate, TaskCancel, TaskModerate,
    TelegramAppCreate, TelegramAppRead, TelegramAppUpdate, TelegramAppDelete,
    TelegramChannelCreate, TelegramChannelRead, TelegramChannelUpdate, TelegramChannelDelete
>;
```

Note: `TaskCreate`, `TaskCancel`, `TaskModerate` are **legacy orphans** — defined for a planned Task entity that was never built. No `@RequirePermission('TaskCreate')` decorator exists in api-gateway. Reserved for future use; do not reference from new code.

Added 2026-07-20 (Task #110 sub-PR 2): `CmsPostRead`, `CmsPostRestore`, `CmsPostResend`, `CmsPostPublish`, `CmsPostUpdate`.

## Role mapping

Defined as `tuple<str, array<Permission>>` functions in `auth.esdl`. Invoked by the server when a new org is bootstrapped.

| Role        | Permissions (TOTAL)                                                                                                                       |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `Owner`     | `[Permission.Owner]` (sentinel — matches everything)                                                                                      |
| `Admin`     | All `Org*`, all `Billing*`, all `CmsApp*`, all `CmsPost*`, all `Task*`, all `Telegram*`                                                      |
| `Manager`   | `OrgInvite`, `CmsPostRead`, `CmsPostCreate`, `CmsPostUpdate`, `CmsPostPublish`, `CmsPostDelete`, `CmsPostRestore`, `TaskCreate`, `TaskCancel`, `TaskModerate`, `TelegramAppRead`, `TelegramChannelRead`, `TelegramChannelCreate`, `TelegramChannelUpdate` |
| `Accountant`| `BillingView`, `BillingDeposit`, `BillingWithdraw`                                                                                       |

`Manager` deliberately excludes `CmsApp*`, `BillingDeposit/Withdraw`, `CmsPostResend` (admin-only DLQ action), `TelegramApp*` writes and `TelegramChannelDelete`.

## Permission ↔ endpoint matrix (cms only)

See `apps/backend/api-gateway/src/cms/AGENTS.md` for the full matrix. Quick reference:

| HTTP                                     | Verb    | Permission          |
| ---------------------------------------- | ------- | ------------------- |
| `GET /plans`, `GET /plans/:id`           | read    | `CmsPostRead`       |
| `POST /plans/create`, `PATCH /plans/:id` | write   | `CmsPostCreate`     |
| `DELETE /plans/:id`                      | write   | `CmsPostDelete`     |
| `GET /cms/content`, `GET /cms/content/:id` | read  | `CmsPostRead`       |
| `POST /cms/content`, `PATCH /cms/content/:id` | write | `CmsPostCreate`  |
| `DELETE /cms/content/:id`                | write   | `CmsPostDelete`     |
| `GET /cms/publications/:id`              | read    | `CmsPostRead`       |
| `GET /cms/publications/:id/status`       | admin   | `CmsPostResend`     |
| `POST /cms/publications/:id/resend`      | admin   | `CmsPostResend`     |
| `GET /cms/publications/byPlan/:planId`   | read    | `CmsPostRead`       |
| `GET /cms/publications/byChannel/:channelId` | read | `CmsPostRead`       |
| `POST /cms/publications/create`, `PATCH /cms/publications/:id` | write | `CmsPostCreate` |
| `POST /cms/publications/:id/publish`     | write   | `CmsPostPublish`    |
| `DELETE /cms/publications/:id`           | write   | `CmsPostDelete`     |

Endpoints with **no** permission decorator (e.g., `GET /health`) are open by design — `PermissionGuard` short-circuits when no `@RequirePermission` is present on the handler.

## Adding a permission

Five-step ritual. Each step is its own sub-PR under Task #110.

1. **ESDL extension** — add the name to `Permission` enum in `auth.esdl`. Run `pnpm generate`. Commit the regenerated proto + auth.interfaces.ts together (atomic).
2. **Role mapping** — update `create_admin_role`, `create_manager_role`, etc. in `auth.esdl` if the new permission should be granted by default. Update ESDL functions are reflected in the same generate.
3. **DB migration** — `pnpm generate:migration` produces a `.edgeql` migration file. Edit it if you need to backfill existing `CustomRole` rows with the new permission (see Task #110 sub-PR 4 for the pattern).
4. **Gateway decorator** — add `@RequirePermission('NewPermission')` at method or class level. `PermissionGuard` resolves it via the auth-service `CheckPermission` RPC.
5. **e2e test** — add a negative-permission test (the same path with `apiKeyAuth('user')` instead of `'owner'` should return 403).

## Anti-patterns

- Don't hardcode permission names in business logic — always go through `PermissionGuard` + `@RequirePermission`.
- Don't add per-permission RPCs — keep using the generic `OrganizationService.CheckPermission(permission: string)`.
- Don't bypass `PermissionGuard` with `@SkipPermission` without a comment explaining why.
- Don't duplicate permission names — they're declared once in `auth.esdl`. Other surfaces (proto, GQL DTOs) mirror them; if you find yourself typing the string twice, refactor.

## Open follow-ups (not in #110)

- Restore endpoints for plan / content — currently no REST or GQL handler despite `CmsPostRestore` being registered. Tracked separately.
- Telegram permission names — `TelegramXxx` reserved but unused.
- Frontend role-management UI — `src/auth/customrole/` already exists but lacks a permission-set editor.
- Auto-grant new permissions to existing orgs — every new permission requires a backfill migration. Considered for Task #110 sub-PR 4.

## Related

- `apps/backend/auth-service/dbschema/auth.esdl` — enum source of truth
- `apps/backend/auth-service/AGENTS.md` — ESDL conventions
- `apps/backend/api-gateway/src/auth/guards/permission.guard.ts` — runtime guard
- `apps/backend/api-gateway/AGENTS.md` — how the gateway consumes it
- `TASKS/110-permission-naming-convention.md` — source task
- `TASKS/111-cms-api-gateway-final-7pts.md` — parallel follow-up (uses this doc)

## Permission ↔ endpoint matrix (telegram)

| HTTP | Permission |
| --- | --- |
| `POST /telegram/apps` | `TelegramAppCreate` |
| `GET /telegram/apps`, `GET /telegram/apps/:id`, `GET /telegram/apps/count` | `TelegramAppRead` |
| `DELETE /telegram/apps/:id` | `TelegramAppDelete` |
| `POST /telegram/proxy/apps/sendCode/:id`, `verify/:id` | `TelegramAppUpdate` |
| `POST /telegram/auth/legacy/sendCode/:id`, `verify/:id` | `TelegramAppUpdate` (deprecated surface) |
| `POST /telegram/channels` | `TelegramChannelCreate` |
| `GET /telegram/channels`, `/:id`, `/count`, `/:id/history` | `TelegramChannelRead` |
| `PATCH /telegram/channels/:id` | `TelegramChannelUpdate` |
| `DELETE /telegram/channels/:id` | `TelegramChannelDelete` |
