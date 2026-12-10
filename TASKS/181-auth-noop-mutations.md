# Task #181: auth-service no-op mutations (T1-AS-6)

**Status**: Done — merged in PR #225
**Branch**: `feature/181-auth-noop-mutations`
**Source**: `docs/audits/auth-service-honest-audit-2026-12-08.md` → T1-AS-6

---

## Description

Seven mutations validate the id and return `{ success }` without touching the database:
`updateMember`, `deleteMember`, `updateTeam`, `deleteTeam`, `deleteCustomRole`,
`revokeInvitation`, `updateAccount`. Offboarding and revocation report success while
doing nothing; team/member update tests assert only HTTP 200, so they pass over the stubs.
`updateCustomRole` also drops the requested name (the query writes permissions only).

## Changes

- Implement the security-relevant paths: `deleteMember` (`removeMember` query exists),
  `updateMember` (role change, scoped to org), `revokeInvitation`, `deleteCustomRole`,
  `updateCustomRole` name.
- Where no product flow exists yet (`updateTeam`, `deleteTeam`, `updateAccount`), return
  `UNIMPLEMENTED` instead of fake success, so callers cannot believe data changed.
- Add the missing DB filters: member/team/role lookups scoped by `organizationId`.
- Tests: update e2e to assert persistence (get-after-delete returns 404, role change is
  visible, revoked invitation no longer accepts), not just HTTP 200.

## Acceptance

- No handler returns success without a DB write.
- e2e asserts the post-condition for each implemented mutation.

## Implemented (2026-12-08)

- Gateway authorizes every mutation against the **resource** organization: it loads the
  resource (`getMember` / `getTeam` / `getCustomRole` / `getInvitation` — the RPC responses
  now carry the real `organizationId`), runs `assertPermission` with the caller's account
  (`OrgChangeRoles` for member/team/role, `OrgRemoveMember` for member deletion,
  `OrgInvite` for invitations), and only then calls the mutation with that org. REST and GQL.
- auth-service mutations are real and org-scoped:
  - `updateMember` — sets `roleId` only when the role belongs to the same org.
  - `deleteMember` — drops `TeamMember` rows and the member in one transaction;
    returns `ENTITY_NOT_FOUND` instead of success when nothing matched.
  - `updateTeam` — partial update (`name` / `slug` / `isPublic`) scoped by org;
    `deleteTeam` drops team memberships then the team.
  - `updateCustomRole` — renames and/or replaces permissions; empty field = unchanged
    (previously a rename wiped the permission array and the name was dropped).
  - `deleteCustomRole` — refuses (400) while members/invitations still reference the role;
    `revokeInvitation` deletes the invitation (accept then yields 404).
  - `updateAccount` — throws gRPC `UNIMPLEMENTED`; the REST route returns 501. The
    Account schema has no name/avatar field to write.
- `listMembersByOrgId` now returns the `Member` id (it returned the account id, while
  `getMember` filtered by `Member.id`, so `/members/:id` pages never resolved).
- e2e `multi-tenant.e2e-spec.ts`: 12 new tests — 5 cross-tenant rejects (member
  update/delete, team update/delete, role update/delete, invitation revoke), 6 persistence
  checks (role change visible, member gone, role rename keeps permissions, in-use role
  delete → 400, team rename/delete, invitation revoke → 404), account update → 501.
