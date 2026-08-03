# TASKS/137 — Permission model refactor for auth §3

> **Status:** DONE — closed via PR #130 (`feat(auth): #137 permission gates + test fixture fix`)
> **Score delta:** auth §3 Authorization 10/12 → **12/12** (+2pt). Total auth: 93 → **95/100**.

## Problem

Auth honest audit (`docs/audits/auth-honest-audit-2026-07-28.md`) §3 found only 4 `@RequirePermission` guards for 119 files / 7 subdomains. Attempts in TASKS/134 to add 4 more (invitation POST, customrole POST, member POST + PATCH) broke 11 e2e tests with 403 instead of expected 201.

Root cause: `freshApiKey()` test helper creates `Account + Organization + CustomRole + ApiKey` but **no `auth::Member` link**. The auth-service `checkPermission` EdgeQL query filters `auth::Member` by `(account, organization)`, so without a Member link it always returns false → every new `@RequirePermission` guard returns 403.

## Solution (Option B from audit)

Modify `freshApiKey()` to also create the `auth::Member` link. Soft-delete the carrier `Organization` in a separate gel exec so `countOrganizationsByAccount` (which filters `not .isDeleted`) still returns 0 — keeps Free-Tier quota at 1 for the fresh test POST /auth/organizations call.

**Gel WITH-block quirk:** an INSERT'd row is invisible to a subsequent UPDATE/SELECT in the same WITH block when filtered by `.id`. The soft-delete must run as a separate gel query.

## Sub-items

1. **`test/helpers/index.ts → freshApiKey()`** — now creates Account + Org + CustomRole + Member + ApiKey in one WITH, then runs a second `UPDATE auth::Organization FILTER .id = <uuid>'...' SET { isDeleted := true, deletedAt := datetime_current() }` query.
2. **3 new `@RequirePermission` gates added:**
   - `customrole.controller.ts:createCustomRole` → `OrgChangeRoles`
   - `member.controller.ts:createMember` → `OrgChangeRoles`
   - `member.controller.ts:updateMember` → `OrgChangeRoles`
3. **3 new negative e2e tests** (customrole + member × 2). Each uses `intruder = freshApiKey()` + sets `X-Org-Id: targetOrgId` so PermissionGuard resolves against the target org (where no Member link exists) → 403.
4. **Owner sentinel compatibility:** `checkPermission` query short-circuits on `Permission.Owner in array_unpack(.role.permissions)`. freshApiKey defaults to `[Permission.Owner]`, so existing Owner-permission tests pass through all 4 new guards.

## Verified

- `pnpm lint` — 0 errors (12 pre-existing warnings).
- `pnpm --filter @kvads/api-gateway build` — clean.
- `pnpm build:sequential` — clean (auth-service + cms-service + telegram-service all build).
- `pnpm test:e2e:local:teardown` — **140 passed / 5 skipped / 0 failed / 145 total** (baseline grew 137→140, no regressions).

## Score impact

| | Pre | Post |
|---|-----|------|
| auth/ | 93/100 | **95/100** ✅ |
| §3 Authorization | 10/12 | **12/12** (+2pt) |

Remaining 4pt to claimed 99: §4 (no per-endpoint throttles), §8 (incomplete response schemas), §11 (no auth-specific Zod config), §13 (no auth/AGENTS.md).

## Follow-up

- **auth/AGENTS.md** — per AGENTS.md protocol for ≥12-complexity dirs (auth has 119 files). Estimated +1pt (§13 → 4/4). New TASKS to be opened.
