# Task #184: cms-service honest readiness audit

**Status**: Audit complete (2026-12-09) — fixes are separate tasks
**Branch**: `feature/184-cms-service-audit` (docs only)
**Source**: [`docs/audits/cms-service-honest-audit-2026-12-09.md`](../docs/audits/cms-service-honest-audit-2026-12-09.md)

---

## Scope

First production-readiness audit of `apps/backend/cms-service/` against
`docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` (§1-15 re-weighted + §16-21), plus the
`api-gateway/src/cms` surface that authorizes it. Read-only: no code changes in this
task. The earlier gateway-only cms audits (88/100, 2026-08-26) are a different scope;
the architecture findings from #84 (`TASKS/84-cms-service-audit-refactoring.md`) are
referenced, not repeated.

## Result

**46/100, 4 open T1 (2 critical) — not production-ready.**

| T1 | Severity | Summary |
|---|---|---|
| T1-CMS-1 | CRITICAL | No tenant column anywhere: any valid API key/JWT can list/read every org's content, plans, publications (read routes have no `@RequirePermission`; `PermissionGuard` allows when unset). |
| T1-CMS-2 | CRITICAL | Cross-tenant write/publish/charge: foreign `channelId`/`planId`/`contentId` accepted; publishing resolves the channel without org and posts with the channel's org; orders debit that org's balance. |
| T1-CMS-3 | HIGH | Scheduled publish timer uses millisecond components (`+30000`), duplicates the Bull job, `if (endDate) {}` never schedules unpublish, in-process timers are lost on restart, resender init commented out. |
| T1-CMS-4 | HIGH | Failures hidden/leaked: listen error swallowed, plain `Error` on many handlers → gRPC `UNKNOWN`, raw DB messages returned to clients, DB errors → `[]`, no health check/global filter. |

## Acceptance (this audit task)

- [x] Audit doc with T1 evidence and §1-21 scoring
- [x] `tsc -p tsconfig.build.json --noEmit` and `eslint` clean on current cms-service
- [x] 12-migration chain verified by `pnpm test:e2e:local` CMS migrate
- [x] 97 gateway cms e2e tests counted and reviewed
- [x] TASKS/INDEX entry
- [x] No production-code changes

## Follow-up (not in this task)

Create one task per fix wave when implementation starts:

1. **#185 tenant model** — `organizationId` on Content/Plan/Publication + proto +
   gateway org propagation + org filters in every query + cross-tenant e2e.
2. **#186 scheduling** — one Bull scheduler, correct delay, endDate unpublish,
   restore on boot, deterministic job ids, idempotent publish transition.
3. **#187 error/ops** — global RPC filter, health check, graceful shutdown,
   fail-fast `CMS_SERVICE_HOST/PORT`, no raw error messages.
4. **#188 data/tests/deps** — `Content.raw` persistence, list mapping, cms unit
   tests in quality-gate, dependency/doc cleanup, money precision, audit log gaps.

## Notes

- Threshold is ≥85 + T1 clean. The service needs the tenant migration before it can
  approach 85; guards alone cannot fix T1-CMS-1/2.
- `getPlans`' `try { return query() } catch { return [] }` cannot catch async
  rejections; `getContents` does await and silently masks DB failures.
- `ContentDatabaseProvider.createContent` stores `raw: {}`, so the list endpoint
  returns empty raw JSON today; `getContentById` reconstructs from `MessageContent`.
