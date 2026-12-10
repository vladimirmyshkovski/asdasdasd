# Task #203: dedicated OrgUpdate / OrgDelete / ApiKeyManage permissions

**Status**: Done — merged in PR #247
**Branch**: `feature/203-auth-dedicated-permissions`
**Depends on**: nothing

---

## Problem

The gateway reused `OrgChangeRoles` for three unrelated operations:

- updating an organization (`PATCH /auth/organizations/:id`, GQL `updateOrganization`);
- deleting / soft-deleting an organization (`DELETE`, `POST /:id/soft-delete`, GQL `softDeleteOrganization`);
- managing API keys (`/api-keys`, GQL `createApiKey` / `listApiKeys` / `revokeApiKey`).

A role allowed to change member roles therefore also had to be allowed to rename
or delete the organization and to mint keys — the audit flagged this as a T3
service-level authorization gap ("add `OrgUpdate`/`OrgDelete`/`ApiKeyManage`
instead of reusing `OrgChangeRoles`").

## Scope

1. `auth.esdl` — add `OrgUpdate`, `OrgDelete`, `ApiKeyManage` to the
   `Permission` enum; add all three to `create_admin_role` (behavior
   preservation: Admin previously had `OrgChangeRoles`).
2. Migrations:
   - `00022` extends the enum (enum values must exist before functions use them);
   - `00023` alters `create_admin_role` and backfills existing `Owner` / `Admin`
     `CustomRole` rows, because the role functions only run at org bootstrap.
3. Gateway — replace `OrgChangeRoles` with the dedicated permission in
   `organization.controller.ts`, `organization.resolver.ts`,
   `apikey.rest.controller.ts`, `apikey.resolver.ts`.
4. Seeds — `infra/test/init-edgedb.sh` and `infra/ci/init-edgedb.sh` roles get
   the new permissions, so existing e2e fixtures keep their old capabilities.
5. Docs — `docs/auth/PERMISSIONS.md`: enum count 27 → 30, naming table, role
   mapping, auth endpoint matrix, backfill note.
6. Tests — e2e:
   - `organization.e2e-spec.ts`: `OrgUpdate`-only role can PATCH but gets 403
     on DELETE; no-permission role gets 403 on PATCH / DELETE / soft-delete.
   - `apikey.e2e-spec.ts`: `ApiKeyManage`-only role can create / list / revoke;
     no-permission role gets 403 on all three; `ApiKeyManage` does not grant
     organization mutation.

Out of scope: signed internal gRPC context. The service still trusts the gateway
for caller identity; this task only removes the permission over-grant.

## Acceptance

- [x] `pnpm --filter @kvads/auth-service test` — green (8 suites / 32 tests)
- [x] `pnpm --filter @kvads/auth-service lint` + `build` — green
- [x] `pnpm --filter @kvads/api-gateway lint` + `build` — green (0 errors, 12 pre-existing warnings)
- [x] fresh `pnpm test:e2e:local:teardown` — migrations apply from scratch; 23/23
      suites, 283 passed, 1 skipped
- [x] `docs/auth/PERMISSIONS.md` reflects 30 permissions and the new matrix

## Notes

- Task #201 is reserved for #244's renumbering, hence #203 here.
- `checkPermission` is generic (`permission: string`), so no proto change.
- `Manager` deliberately does not get the new permissions (it never had
  `OrgChangeRoles`); only Owner (sentinel) and Admin gain them.

## Result

Merged in PR #247 (`d827aa303`). Fresh-DB local e2e: 23/23 suites, 283 passed,
1 skipped; both migrations applied from scratch, seeds and backfill in place.
Quality Gate / Build green. The remaining auth-service §3 item is the signed
internal gRPC context, which is a separate design decision (secret
distribution), not a permission rename.
