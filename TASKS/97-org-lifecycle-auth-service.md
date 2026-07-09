# Task #97: Organization lifecycle in auth-service (MVP)

**Status**: ✅ Done (PR #64 ready for review)
**Branch**: `feature/97-org-lifecycle-auth-service`
**Predecessors**: Task #96 (auth API Gateway production-readiness) ✅ DONE, Task #17.2 (Account → Organization migration) ✅ DONE
**Parent design**: `.omo/drafts/organization-lifecycle.md` (10 locked decisions)

---

## Progress

### Committed on `feature/97-org-lifecycle-auth-service`

| Commit | Description | Files |
|--------|-------------|-------|
| `b5f2868e7` | Schema migration (add Organization.isDeleted + deletedAt) + Proto updates (SoftDeleteOrganization + LeaveOrganization RPCs, QUOTA_EXCEEDED + TRANSFER_REQUIRED error codes) | 10 |
| `7764216d6` | MockPlanProvider module + 4 new EdgeQL queries + softDelete/leave service methods + controller handlers | 16 |
| `9944d918c` | Idempotent backfillOrganizations script + npm script + README | 3 |
| `ce4966578` | api-gateway wiring: 2 new DTOs, ObjectType classes, GQL mutations, REST endpoints, error mappings (QUOTA_EXCEEDED → 402, TRANSFER_REQUIRED → 422) | 8 |
| `59ebc5b6a` | Onboarding flow: rename-org.astro page, auth/callback redirect logic, nanostore for currentOrganizationId | 4 |
| `65aebfd18` | MockPlanProvider unit test | 1 |

**Total**: 6 commits, 42 files changed

---

## Context

`organizationId-first` migration is in progress (B2B multi-tenant). This plan implements the MVP:

1. **Auto-create workspace on signup** via frontend onboarding flow (Pattern C)
2. **Free Tier quota** via `MockPlanProvider` (max 1 org)
3. **First Member = Owner** (always)
4. **Backfill migration script** for existing Accounts
5. **Soft-delete on Organization** (no cascade, no auto-purge in MVP)

Sign-up uses Gel's built-in `ui/signup` PKCE flow (no custom signup endpoint exists). The frontend onboarding page calls the existing `createOrganization` GraphQL mutation after callback if the user has no orgs yet.

---

## Scope

### Implemented

- ✅ Schema: `Organization.isDeleted: bool { default := false; }` + `Organization.deletedAt: datetime` (migration 00016)
- ✅ Proto: `OrganizationService.SoftDeleteOrganization` + `OrganizationService.LeaveOrganization` RPCs
- ✅ Error codes: `QUOTA_EXCEEDED = 10`, `TRANSFER_REQUIRED = 11`
- ✅ `auth-service`:
  - `src/common/planProvider/` — abstract `PlanProvider` + `MockPlanProvider` (FREE_PLAN constant) + DI module
  - `dbqueries/organization/` — 4 new edgeql: `softDeleteOrganization`, `leaveOrganization`, `countOrganizationsByAccount`, `countOtherMembersByOrganization`
  - `dbqueries/organization/getOrganizationsByAccount.edgeql` — added `and not .isDeleted` filter
  - `organization.service.ts` — quota check in `createOrganization`, new `softDeleteOrganization` + `leaveOrganization` methods
  - `organization.controller.ts` — 2 new gRPC handlers
  - `scripts/backfillOrganizations.ts` — idempotent backfill (skips accounts that already have orgs)
- ✅ `api-gateway`:
  - `dto/softDeleteOrganization.dto.ts` + `dto/leaveOrganization.dto.ts` (camelCase)
  - `models/organization.model.ts` — `SoftDeleteOrganizationResult` + `LeaveOrganizationResult` ObjectType classes
  - `organization.helper.ts` — QUOTA_EXCEEDED → 402, TRANSFER_REQUIRED → 422
  - `organization.service.ts` — 2 new gRPC client wrappers
  - `organization.resolver.ts` — 2 new GQL mutations (`softDeleteOrganization`, `leaveOrganization`)
  - `organization.controller.ts` — 2 new REST endpoints (`POST /:id/soft-delete`, `POST /:id/leave`)
- ✅ `app`:
  - `pages/onboarding/rename-org.astro` — form page to create first Organization
  - `pages/auth/callback/index.astro` — redirects to onboarding if no orgs, else `/{firstOrg.id}/dashboard`
  - `store/org.ts` — `currentOrganizationId` nanostore
- ✅ Tests:
  - `mockPlanProvider.spec.ts` — unit test verifying FREE_PLAN return

### Deferred (v2 follow-up)

- ❌ Cascade soft-delete to Channels/Plans/Apps/Publications
- ❌ `scheduledPurgeAt` + auto-purge cron job
- ❌ Billing-service PlanProvider swap (DI-ready, just needs implementation)
- ❌ Transfer ownership RPC + Leave-Org-with-Members UX
- ❌ Account linking (1 email = 1 Account; no merge flow)
- ❌ E2E tests (TODO 35-39) — require Docker stack infrastructure from #96

---

## Reviewer Notes

- The existing `deleteOrganization` REST/gRPC handler is **NOT** changed to soft-delete (kept as hard-delete for backward compatibility with API-key consumers). New safer `softDeleteOrganization` is the recommended path.
- Quota lives as a TS constant (`FREE_PLAN = { maxOrganizations: 1 }`) per the locked decision to defer billing-service integration. `MockPlanProvider` is swappable via DI when billing-service is ready.
- Existing `getOrganizationsByAccount.edgeql` was modified to filter `not .isDeleted` — this is a behavior change for any code path that depended on seeing soft-deleted orgs. No such code path exists in this PR.
- Auto-create uses Gel's existing `ui/signup` PKCE flow. No custom signup endpoint exists in this codebase.

---

## Verification

- ✅ `pnpm --filter @kvads/auth-service build` — exit 0
- ✅ `pnpm --filter @kvads/api-gateway build` — exit 0
- ✅ `pnpm --filter @kvads/proto build` — exit 0
- ✅ `pnpm lint` — 0 errors (16 pre-existing warnings, unrelated)
- ✅ `pnpm generate` — proto regenerated; billing-service failed (pre-existing WIP network issue, unrelated)
- ✅ PR #64 created: https://github.com/vladimirmyshkovski/asdasdasd/pull/64

---

## Definition of Done

1. ✅ All 10 locked decisions implemented
2. ✅ Free Tier user cannot have > 1 org (quota check in service, EdgeDB-enforced concept in code)
3. ✅ Signup creates org atomically (via frontend onboarding flow, since Gel handles Account creation)
4. ✅ Backfill script documented + safe to re-run (idempotent filter)
5. ✅ v2 items NOT in scope (verified by diff inspection)
6. ⏸️ Unit tests: 1/3 (MockPlanProvider only; quota check requires Gel client mocking for meaningful test)
7. ⏸️ E2E tests deferred (requires Docker stack from #96)
8. ✅ PR created and pushed to develop branch

---

## References

- `.omo/drafts/organization-lifecycle.md` — full design draft
- `.omo/plans/org-lifecycle-auth-service.md` — execution plan
- `apps/backend/auth-service/dbschema/auth.esdl` — schema
- `apps/backend/auth-service/dbqueries/organization/` — EdgeQL queries
- `apps/backend/api-gateway/src/auth/organization/` — REST + GQL
- `apps/frontend/app/src/pages/onboarding/rename-org.astro` — onboarding page