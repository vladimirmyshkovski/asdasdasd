# Task #185: cms-service tenant scoping

**Status**: In progress (2026-12-09) — code complete, local e2e green, PR pending
**Branch**: `feature/185-cms-tenant-scoping`
**Source**: T1-CMS-1 + T1-CMS-2 in
[`docs/audits/cms-service-honest-audit-2026-12-09.md`](../docs/audits/cms-service-honest-audit-2026-12-09.md)
(planned on `feature/184-cms-service-audit`)

---

## Problem

No row in cms-service carried an organization. Any valid API key or JWT could
read every tenant's content, plans and publications (read routes had no
`@RequirePermission`), and could write/publish/charge against a foreign
`channelId` / `planId` / `contentId` by id.

## Scope

1. **Schema** — `required organizationId: uuid` on `Content`, `Plan`,
   `Publication`; index on each. Legacy rows are backfilled with the nil UUID so
   they become orphaned and invisible instead of leaking into an arbitrary tenant.
2. **Proto** — `optional string organizationId = 100` in every cms Request
   message (content, plan, publication, order, job).
3. **Gateway** — `PermissionGuard` resolves the org for every authenticated
   request (`X-Org-Id` → API-key org → first org of the account) and stores it on
   `req.organizationId`; the ALS store forwards it as `x-organization-id` gRPC
   metadata. Read routes and all GQL `@Query`/read resolvers get
   `@RequirePermission('CmsPostRead')`.
4. **cms-service** — `OrganizationContextInterceptor` copies the metadata onto
   the request, overwriting any caller-supplied `organizationId`, and rejects a
   call without it (`PERMISSION_DENIED`). `requireOrganizationId()` guards
   internal paths (queues, timers, consumers). Every EdgeQL query filters by org;
   Bull job payloads and the DLQ carry the org.
5. **Cache** — content cache key includes the org (id alone leaked rows across
   tenants for the cache TTL).

## Acceptance

- [x] `pnpm --filter @kvads/cms-service exec tsc --noEmit` — 0 errors
- [x] `pnpm --filter @kvads/api-gateway exec tsc --noEmit` — 0 errors
- [x] `pnpm lint` clean on both packages (pre-existing warnings only)
- [x] `GEL_DSN=... pnpm --filter @kvads/cms-service generate:edgeql:queries` regenerated
- [x] Migration `00013-m1mkdg7` applied to the local e2e database
- [x] `apps/backend/api-gateway/test/cms/tenant-scoping.e2e-spec.ts` — 13/13 pass
      (foreign tenant read/list/update/delete/publish/byPlan, cross-tenant plan
      delete returns `error` with no `success`)
- [x] `pnpm test:e2e:local` — 21/21 suites, 258 passed, 1 skipped, 0 failed
  (`kvads-local-base` rebuilt; cms-service image bakes `dist` from it)

## Not in this task

- #186 scheduling (duplicate timer + Bull job, `if (endDate) {}` no-op,
  in-process timers lost on restart, resender never started).
- #187 error/ops (global RPC filter, health check, fail-fast config).
- #188 data/tests/deps (`Content.raw` not persisted, list mapping, unit tests,
  money precision).

## Notes

- `organizationId` is transport metadata, not a client field: gateway `main.ts`
  runs `ValidationPipe` with `forbidNonWhitelisted`, so a client sending
  `organizationId` in a body gets 400; the interceptor overwrites it anyway.
- JWT sessions have no org claim — the guard picks the account's first
  organization and logs a warning when there is more than one. Multi-org
  clients must send `X-Org-Id`.
- Issue #185 on GitHub is an unrelated merged telegram PR; this task is tracked
  by this file, not by `Closes #185`.
