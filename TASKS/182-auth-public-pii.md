# Task #182: auth-service public PII endpoints (T1-AS-4) + re-audit

**Status**: Done — merged in PR #226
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

## Implemented (2026-12-09)

- `GET /auth/members/:id`: `@Public()` removed. Requires an API key (class-level
  `ApiKeyGuard`); the key's organization must match the member's organization, otherwise
  the response is **404**, so a foreign id cannot be confirmed. The response now carries
  the real `organizationId` (via #181's `getMember` projection).
- `GET /auth/invitations/:id`: `@Public()` removed, `ApiKeyGuard` added; same-org check →
  **404** for a foreign invitation. The pre-auth flow keeps `GET /auth/invitations/by-token/:token`.
- List responses unchanged: the UI needs email + role in the org member list, and all list
  routes require an API key bound to that organization.
- e2e: `invitation.e2e-spec.ts` (no key 401, owner 200, foreign org 404) and
  `multi-tenant.e2e-spec.ts` (member no-key 401, member foreign 404, invitation reads with
  the owning key).
- Re-audit: [`docs/audits/auth-service-readiness-reaudit-2026-12-09.md`](../../docs/audits/auth-service-readiness-reaudit-2026-12-09.md)
  — **65/100, 0 open T1**; T1-AS-1..6 recorded in `t1_closed`. Remaining gap to 85 is the
  T2/T3 backlog (service-level authorization, health check, config fail-fast, logging,
  unit tests, CI e2e source build).
