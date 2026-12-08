# Task #181: auth-service no-op mutations (T1-AS-6)

**Status**: Backlog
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
