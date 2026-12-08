# Task #182: auth-service public PII endpoints (T1-AS-4) + re-audit

**Status**: Backlog
**Branch**: `feature/182-auth-public-pii`
**Source**: `docs/audits/auth-service-honest-audit-2026-12-08.md` → T1-AS-4

---

## Description

`GET /auth/members/:id` is `@Public()` and returns account email, role name and full
permission array; `GET /auth/invitations/:id` is `@Public()` and returns the invitee
email, org and role. UUIDs are the only protection. `GET /auth/teams/:id` stays public
(team metadata, low sensitivity) but must not gain PII fields.

## Changes

- `member.controller.ts` / `invitation.controller.ts` — drop `@Public()`; require an API
  key and same-org access for member; for invitation, allow the token-based public lookup
  (`by-token/:token`) only, not lookup by id.
- Projections: member-by-id for same-org callers; no email in list responses for
  non-`OrgChangeRoles` callers (or keep as-is if the UI requires it — document the decision).
- Negative e2e: no key → 401; other org's member/invitation id → 404.
- Re-audit auth-service after #179-#182; update score/T1 in readiness JSON.

## Acceptance

- Public member/invitation id lookups are gone; tests cover 401/404.
- Fresh audit doc with T1-AS-1..6 closed (each recorded in `t1_closed`).
