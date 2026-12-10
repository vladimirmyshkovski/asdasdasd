# Task #180: auth-service invitation acceptance (T1-AS-5)

**Status**: Done — merged in PR #224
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

## Implemented (2026-12-08)

- `AcceptInvitationRequest.accountId` added to the proto (regenerated `.pb.ts`).
- REST: `POST /auth/invitations/accept` — the handler was previously a second
  `@Post()` shadowed by create and required `OrgInvite`; it is now a distinct
  JWT-authenticated route (`@HttpCode(200)`), account from the verified token,
  and no org permission (the invitee is not a member yet; the emailed token is
  the proof).
- auth-service `acceptInvitation`: new EdgeQL transaction — `for` the invitation
  matching token / not accepted / not expired, insert `Member` from the
  invitation's organization+role (`unless conflict on ((.organization,
  .account))` for idempotency) and set `accepted := true` in one statement.
  First accept returns the member, a repeat/expired token returns `null` →
  gateway maps to 409/410 instead of 500.
- Gateway invitation gRPC wrapper now throws the shared `getInvitationServiceError`
  HttpException mapping (it defined a local plain-`Error` twin, so every error
  envelope surfaced as 500).
- GQL `acceptInvitation` passes the verified account id.
- `invitation.e2e-spec.ts` unskipped (7 tests: list, public get, 401 without JWT,
  accept→member, second accept 409, expired 410, OrgInvite revoke guard).
