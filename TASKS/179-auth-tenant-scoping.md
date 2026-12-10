# Task #179: auth-service tenant scoping (T1-AS-1..3)

**Status**: Done — merged in PR #223
**Branch**: `feature/179-auth-tenant-scoping`
**Source**: `docs/audits/auth-service-honest-audit-2026-12-08.md` → T1-AS-1, T1-AS-2, T1-AS-3

---

## Description

The auth gateway authenticates the caller but never verifies that the organization in
the request is the caller's organization. Three critical paths follow:

- `POST /auth/members` / `POST /auth/invitations` / `POST /auth/customroles` — guard checks
  the `X-Org-Id` header while the service writes to `body.organizationId`; `roleId` is not
  checked against the org → Owner takeover.
- `PATCH|DELETE|POST /auth/organizations/:id[/soft-delete]` — no `PermissionGuard`; the
  service mutates by id only; hard delete cascades every tenant table.
- `POST|GET /api-keys`, `POST /api-keys/:id/revoke` — JWT user supplies `organizationId`,
  no membership check; the minted key then grants that org.

## Changes

- Gateway: on every org-scoped route compare the path/body `organizationId` with the
  authenticated key's org (`ApiKeyGuard`) or verify membership/permission for JWT callers.
  Add `@RequirePermission('OrgChangeRoles')` to org update/delete/soft-delete and API-key
  routes; team routes reuse `OrgChangeRoles` (shortcut: dedicated `Team*`/`ApiKey*` enum
  values when the permission enum is next extended).
- Service: `addMember.edgeql` / `createInvitation` / `createCustomRole` assert that
  `roleId` belongs to `organizationId`; member create must not accept an arbitrary role.
- `deleteOrganizationById` keeps the cascade but only after the gateway tenant check.
- e2e: new `multi-tenant.e2e-spec.ts` — two orgs, cross-org member create / org patch /
  org delete / key mint all rejected (403/404).

## Implemented (2026-12-08)

- `assertPermission()` helper (`src/auth/guards/assert-permission.helper.ts`)
  checks a permission against the **resource** org (never the API-key's bound
  org). Used explicitly where the target org is in the body/resolver args:
  organization update / delete / soft-delete, API-key create / list / revoke
  (`OrgChangeRoles`), member / team / custom-role create (`OrgChangeRoles`),
  invitation create (`OrgInvite`), REST + GQL.
- `PermissionGuard` keeps its previous header/claim semantics — it is still
  used by telegram/cms/billing routes where the JWT org claim is authoritative,
  so it must not reinterpret their bodies.
- Defense in depth: `addMember`, `createMember`, `createInvitation`,
  `inviteToOrganization` now select the role with
  `.organization.id = <uuid>$orgId`, so a foreign role cannot be attached even
  if a future gateway route forgets the check.
- e2e: `multi-tenant.e2e-spec.ts` (6 tests: 3 cross-tenant rejects for org
  update/delete/member, key mint reject, own-org member create + key mint).
- Test infra: the auth-service container now rebuilds from the mounted source
  at start (it previously ran the base-image snapshot, so local e2e never
  exercised the branch; `edgeql/` and `libs/` are mounted for the same reason).

## Acceptance

- Cross-tenant attempts return 403/404; own-org flows unchanged.
- `pnpm test:e2e:local:teardown` green; readiness T1-AS-1..3 closed in `t1_closed`.
