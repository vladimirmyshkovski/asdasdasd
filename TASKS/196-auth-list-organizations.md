# Task #196: auth-service listOrganizations returns the account's organizations

**Status**: Done — merged in PR #240
**Branch**: `feature/196-auth-list-organizations`
**Source**: T3 `§12 Implement listOrganizations` in
[`docs/PRODUCTION_READINESS.json`](../docs/PRODUCTION_READINESS.json)

---

## Problem

`OrganizationService.listOrganizations` ignored its request and always
returned `{ organizations: [], total: 0 }`, although the generated query
`getOrganizationsByAccount` and the provider method already existed. The
gateway made it worse: it read `@Query('accountId')` instead of the
API-key context, so a real account id never reached the service.

The existing e2e only asserted HTTP 200, so the empty list was invisible.

## Scope

1. `auth-service` — call `getOrganizationsByAccount`, map rows to the proto
   `Organization` shape (`description` is not stored in the auth schema),
   filter by `organizationId` when the request carries it, sort by name and
   set `total`; missing `accountId` → `INVALID_ARGUMENT`.
2. `api-gateway` — take the account from `@ApiKeyUser()` like every other
   organization route instead of the query string.
3. Tests — unit coverage for mapping/sorting/filter/validation/failure and an
   e2e assertion that a created organization is present in the list.
4. Readiness — drop the T3 entry from the JSON scoreboard and its mirror.

## Acceptance

- [x] `pnpm --filter @kvads/auth-service test` — green (4 new cases)
- [x] `pnpm --filter @kvads/auth-service lint` / `build` — green
- [x] `pnpm --filter @kvads/api-gateway lint` / `build` — green
- [x] `pnpm test:e2e:local` — organization spec + full suite green
- [x] `node scripts/readiness-check.js` — no score regression

## Notes

- The proto request already had `accountId` (field 1) and optional
  `organizationId` (field 2); the service comment claiming otherwise was stale.
- `description` is not a field of `auth::Organization`, so the response keeps
  it empty — same as `getOrganization`.

## Result

Merged in PR #240. `GET /auth/organizations` now returns the organizations of
the API key's account (sorted, `total` set), the T3 item is gone from
`PRODUCTION_READINESS.json`/`.md`, and the score is unchanged at 86/100
(T3 is unscored).
