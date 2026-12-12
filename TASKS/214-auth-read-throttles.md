# Task #214: auth-service §4 — per-endpoint throttles on read/list routes

**Status**: Done
**Branch**: `feature/214-auth-read-throttles` (merged as `d02636abd`, PR #264, 2026-12-12)
**Source**: `docs/PRODUCTION_READINESS.json` → auth-service `t3_backlog` §4; `docs/audits/auth-service-readiness-reaudit-2026-12-09-hardening.md` §4.

---

## Problem

Sensitive auth mutations carry `@Throttle(10/60 s)` and cms writes carry
`20/60 s`, but the auth read/list surface (account, api keys, custom roles,
invitations, members, organizations, teams) only relies on the global
100 req/60 s guard. A client that resolves ids by listing cannot be slowed
down, and `getInvitationByToken` is a token-probing surface.

## Scope

- Add per-endpoint throttles on the read/list REST routes in
  `api-gateway/src/auth/*/*.controller.ts`:
  - 60 req/60 s for ordinary reads (`getCurrentAccount`, `listKeys`,
    `getCustomRole`, `listCustomRolesByOrgId`, `getInvitation`,
    `listInvitationsByOrgId`, `getMember`, `listMembersByOrgId`,
    `getOrganization`, `listOrganizations`, `getTeam`,
    `listTeamsByOrgId`);
  - 20 req/60 s for `GET /auth/invitations/by-token/:token` (token probing).
- Mutations already carry their own limits; GraphQL auth paths are not part
  of the REST controllers and keep the global guard.
- No behavior change other than 429 above the limit.

## Acceptance

- [x] `pnpm --filter @kvads/api-gateway lint/build/test` — green
- [x] targeted auth e2e green in the local stack (limits are above real test
      volume)
- [x] readiness JSON/MD updated
