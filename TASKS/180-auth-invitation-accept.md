# Task #180: auth-service invitation acceptance (T1-AS-5)

**Status**: Backlog
**Branch**: `feature/180-auth-invitation-accept`
**Source**: `docs/audits/auth-service-honest-audit-2026-12-08.md` → T1-AS-5

---

## Description

Accepting an invitation is broken twice: the REST route carries `@RequirePermission('OrgInvite')`,
which an invitee (not yet a member) can never pass, and `InvitationService.acceptInvitation`
only flips `accepted = true` — it never inserts a `Member`, so the token is consumed without
joining the organization. The request has no `accountId`.

## Changes

- `libs/proto/src/source/proto/auth/invitation.proto` — add `accountId` to
  `AcceptInvitationRequest`; regenerate.
- REST accept route: `@Public()` + `@UseGuards(JwtAuthGuard)` (keep the class-level
  ApiKeyGuard for the other routes), account from the JWT, not the body.
- Service: in one transaction insert `Member { organization, account, role := invitation.role }`,
  set `accepted := true`, reject expired/already-accepted/failed insert; verify the
  invitation email matches the account email when present.
- Gateway `acceptInvitation` passes the JWT account; GQL resolver unchanged shape.
- Unskip and update `apps/backend/api-gateway/test/invitation.e2e-spec.ts` (happy path,
  expired, double-accept).

## Acceptance

- Invitee with a valid token joins with the invited role; second accept → conflict.
- Invitation e2e no longer skipped; `pnpm test:e2e:local:teardown` green.
