# Task #227: auth audit log (#41) — signed actor context

**Status**: In Progress
**Branch**: `feature/227-auth-audit-actor`
**Source**: `docs/PRODUCTION_READINESS.json` → auth domain `t3_backlog`
("Audit log (#41, shared with cms)"); TASKS/41 (the original audit-log
implementation).

---

## Problem

`AuditLogEntry` and `AuditLogService` shipped in #41, but only
`OrganizationCreate` was wired: every other auth mutation (member, invitation,
API key, organization update/delete) left no audit trail. The blocker was
identity — the auth-service never received the acting account. Most request
messages have no `accountId`, and the signed internal context carried only
`organizationId`; the payload `accountId` that does exist (member, invitation,
API key) is the *target* account, not the caller.

## Decision

- The gateway signs `{organizationId, accountId}` into `x-internal-context`.
  `accountId` comes from the authenticated request (`req.user.accountId` /
  `sub` / `account`), the same precedence the permission guard uses.
- auth-service keeps the verified context in an AsyncLocalStorage for the
  duration of the call, so services read the actor without touching proto
  messages.
- `AuditLogService.recordAction` defaults `actorId` to that ALS actor; an
  action with no resolvable actor (scheduler, internal call) is skipped with a
  warning instead of failing the mutation.
- The audit insert resolves the organization with `select` instead of a cast,
  so an `OrganizationDelete` recorded after a hard delete still persists (the
  org link is simply empty).

## Actions wired

| Mutation | Action |
|----------|--------|
| organization update | `OrganizationUpdate` |
| organization delete / soft delete / owner leave | `OrganizationDelete` |
| member create | `MemberInvite` |
| member role change | `MemberRoleChange` |
| member delete / self leave | `MemberRemove` |
| invitation create | `InvitationCreate` |
| invitation accept | `InvitationAccept` |
| invitation revoke | `InvitationRevoke` |
| API key create | `ApiKeyCreate` |
| API key revoke | `ApiKeyRevoke` |

## Compatibility

Old tokens `{organizationId, exp}` still verify (the actor is optional), and a
new token verifies on an old service (the extra field is ignored). During a
rolling deploy the only effect is a skipped audit row plus a warning.

## Non-goals

- CMS / Telegram / Payment audit (follow-ups #41.1–#41.3).
- Audit-log retention or export.

## Validation

- `pnpm --filter @kvads/auth-service test` — 12 suites / 50 tests
- `pnpm --filter @kvads/auth-service lint` / `build` — green
- `pnpm --filter @kvads/api-gateway test` — 1 suite / 8 tests
- `pnpm --filter @kvads/api-gateway lint` / `build` — green
- `pnpm readiness:check:ci` — no regressions
