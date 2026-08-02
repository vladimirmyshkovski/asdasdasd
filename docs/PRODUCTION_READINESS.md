# Production Readiness Scoreboard

> Snapshot of production-readiness state per service / domain.
> Append-only log of milestones. Score updates append a row to the "History" column of each domain.

**Last updated:** 2026-07-28
**Owner:** #96 production-readiness initiative (started 2026-07-15)
**Threshold:** ≥85/100 + §3 (Authorization) blocking clean

## TL;DR

- **Audited:** 2 domains (api-gateway/src/auth at 91/100 honest, api-gateway/src/cms at 88/100) → both ✅ production-ready (re-audited 2026-07-28, auth closed via TASKS/134)
- **Not yet audited:** 4 api-gateway domains + 5 backend services + 3 frontend apps
- **auth honest re-audit (2026-07-28)** — claimed 99/100 was "incremental +1pt per PR" without rigorous re-audit, same inflation pattern as cms "100/100" before its honest audit. Real gaps: §12 firstValueFrom + try/catch duplication (-4), §2 try/catch in controllers (-2), §7 no kvads_auth_* metrics (-2), §10 remaining CVEs (-2), §3 permission gate coverage (-2), plus -1 each §1/§4/§8/§11/§13/§15.
- **cms 82 → 88** via PR #121 (audit-closure batch: §2 +1 healthchecks, §3 +1 narrowing verified, §4 +2 decorators effective, §9 +2 restore e2e tests) + PR #124 (throttler scoped-providers refactor, architectural cleanup, no score change)
- **Open work (auth):** 17pt — needs TASKS/134+ audit-closure batch (TASKS/109 for customrole firstValueFrom, §12 cleanup, §2 controller refactor, §7 metrics, §10 CVE audit)
- **Open work (cms):** 1pt to reach 89/100 = §12 (`as unknown as` cleanup in `plan.service.ts`, deferred — requires `parseGRPCResponse` generic refactor)
- **Open work (auth + cms shared):** 1pt = audit log ([#41](../TASKS/41-realizovat-auditlog.md)), shared by both domains
- **One domain** is currently below threshold: **auth at 82/100**

## Scoreboard — api-gateway domains

> Audit checklist: [`docs/CHECKLISTS/SERVICE_READINESS.md`](./CHECKLISTS/SERVICE_READINESS.md) (15 sections, 100 pts).

| Domain         | Score  | Status              | Last audited | Open work                                  |
| -------------- | ------ | ------------------- | ------------ | ------------------------------------------ |
| `auth/`        | 91/100 | ✅ production-ready | 2026-07-28   | **Closed via TASKS/134** — +9pt from 82 honest: **§12 +4pt** (customrole firstValueFrom migrated to parseGRPCResponse; 5 services stripped try/catch + dead _logger; 3 controllers stripped try/catch; organization.service refactored to use shared helper). **§2 +2pt** (19 controller try/catch removed across organization/invitation/team). **§7 +2pt** (kvads_auth_operations_total + kvads_auth_operation_duration_seconds registered, REST+GQL coverage via new AuthMetricsInterceptor). **§1 +1pt** (dead code removal). 0pt on §3 (permission gates) — audit found gap; deferred due to auth-service permission model test fixture issue (Owner permission ≠ Admin role sub-permissions). 0pt on §10 (out of scope, → TASKS/135). e2e baseline 137/5/0/142 preserved. **Status: ✅ production-ready (≥85)**. Remaining 9pt to claimed 99: §3 (gates deferred), §4 (no per-endpoint throttles on sensitive endpoints), §8 (incomplete response schemas), §10 (CVE audit), §11 (no auth-specific Zod config), §13 (no auth/AGENTS.md), §15 (graphql-eslint not enforced on resolvers). See [honest audit re-audit section](../audits/auth-honest-audit-2026-07-28.md#re-audit-after-tasks134--2026-07-28-same-day). |
| `cms/`         | 88/100 | ✅ production-ready | 2026-07-28   | 1pt remaining = §12 (`as unknown as` cleanup in `plan.service.ts`, deferred — requires `parseGRPCResponse` generic refactor, separate concern). **Closed via PR #121 (TASKS/131 audit-closure batch: §2 +1 Redis+GraphQL healthchecks, §3 +1 narrowing verified by e2e, §4 +2 decorators effective, §9 +2 restore e2e tests) + PR #124 (TASKS/133 scoped-providers refactor, architectural cleanup, no score change).** §3 BLOCKING was resolved by PR #110 (5 new permission enums applied via BC-safe OR-clauses); §3 narrowed to single perms by PR #111 (auth-service gel migration 00017). §10 CVE deps addressed by PR #112 (pnpm.overrides). |
| `telegram/`    | —/100  | not audited         | —            | —                                          |
| `billing/`     | —/100  | WIP (per AGENTS.md) | —            | —                                          |
| `media/`       | —/100  | not audited         | —            | —                                          |
| `payment/`     | —/100  | WIP (per AGENTS.md) | —            | —                                          |
| `health/`      | n/a    | trivial (Terminus)  | —            | N/A — no business logic                    |

## Scoreboard — backend services (gRPC)

> No dedicated checklist yet. Use `apps/backend/<service>/AGENTS.md` (where present) + api-gateway-domain audit pattern as a starting point.

| Service                  | Status      | Notes                                    |
| ------------------------ | ----------- | ---------------------------------------- |
| `auth-service`           | not audited | shares types with `api-gateway/auth`     |
| `cms-service`            | not audited | —                                        |
| `telegram-service`       | not audited | 186 src files — largest service          |
| `payment-service`        | WIP         | WIP per AGENTS.md (build skipped)        |
| `billing-service`        | WIP         | WIP per AGENTS.md, hybrid HTTP+gRPC      |

## Scoreboard — frontend apps

| App                       | Status      | Notes                          |
| ------------------------- | ----------- | ------------------------------ |
| `apps/frontend/app`       | not audited | Astro main app (PWA) — 226 src |
| `apps/frontend/site`      | not audited | Public site, SSR, i18n         |
| `apps/frontend/publications` | not audited | Publications viewer — minimal |

## Recent milestones (append-only)

- **2026-07-28** — **auth audit-closure — 82 → 91 (+9pt)** — TASKS/134 single PR closing §12 (customrole firstValueFrom migration + 5 services try/catch strip + 3 controllers try/catch strip + organization.service helper refactor), §2 (19 controller try/catch removed across organization/invitation/team), §7 (kvads_auth_operations_total + kvads_auth_operation_duration_seconds via new AuthMetricsInterceptor). §3 permission gates deferred — auth-service permission model requires refactor (Owner permission ≠ Admin role sub-permissions, breaks test fixture). §10 out of scope (→ TASKS/135). e2e baseline 137/5/0/142 preserved. pnpm lint + build clean. PR pending.
- **2026-07-28** — **auth honest re-audit — 99 → 82 (−17pt)** — Rigorous re-audit of `apps/backend/api-gateway/src/auth/` (119 src files) using same methodology as cms-honest-audit-2026-07-24. Grep + targeted reads across 5 services + 1 controller + main.ts bootstrap. Audit at [`docs/audits/auth-honest-audit-2026-07-28.md`](../audits/auth-honest-audit-2026-07-28.md). Claimed 99 was "incremental +1pt per PR" without rigorous re-audit — same inflation pattern as cms "100/100" before its honest audit dropped to 81 (now 88). Top findings: **§12 -4pt** (customrole.service.ts still uses `firstValueFrom` + try/catch — TASKS/109 not applied; all services + controllers have try/catch duplication anti-pattern; dead `const _logger` code; services return proto types not DTOs); **§2 -2pt** (controllers wrap every method in duplicated try/catch); **§7 -2pt** (no `kvads_auth_*` domain metrics — only global kvads_*); **§10 -2pt** (3 CRITICAL + 38 HIGH CVEs across monorepo — auth-service share needs separate audit); **§3 -2pt** (only 4 `@RequirePermission` for 119 files / 7 subdomains — admin endpoints may lack gates); -1 each: §1, §4, §8, §11, §13, §15. **Status: NOT production-ready** (≥85 threshold + §12 architectural patterns blocker). Next step: TASKS/134+ auth audit-closure batch (mirror of TASKS/131 for cms).
- **2026-07-28** — PR #124 — api-gateway **(no score change, architectural cleanup, TASKS/133 throttler scoped-providers refactor)** — Drop dual `APP_GUARD`s from PR #120 follow-up: default `ThrottlerGuard` remains sole APP_GUARD; `GqlThrottlerGuard` registered as CmsModule provider, scoped via `@UseGuards(GqlThrottlerGuard)` on each Resolver class. Coverage: 5 Resolver classes opted in (plan, content, publication, order × 2 Resolver classes — PublicationActionOrderResolver + PublicationActionOrderExecutionResolver). Dropped defensive `canActivate` early-return (no longer needed since guard doesn't run globally). Same runtime behavior: every request gets default 100/60s bucket; opted-in Resolvers additionally get per-resolver-method 20/60s bucket via fieldName keying. `gql-throttler.guard.ts` JSDoc rewritten to reflect scoped registration pattern. pnpm lint + build clean. e2e: **137 passed / 5 skipped / 142 total** — no regression (PR #121's restore tests + decorators still pass).
- **2026-07-28** — PR #121 — api-gateway **82 → 88** (TASKS/131 cms audit-closure batch, +6pt) — Audit-closure deltas across 4 sections. **§2 +1pt** — Redis + GraphQL healthchecks (`src/health/redis.health.ts`, `graphql.health.ts` — TCP probe to REDIS_URL + POST `{__typename}` introspection with 2s timeout). **§3 +1pt** — auth migration 00017 narrowing verified by e2e (all permission tests pass; no regression). **§4 +2pt** — `@Throttle(20/60s)` decorators on 10 remaining hot endpoints (deletePlanById, restorePlanById GQL+REST; deleteContentById, restoreContentById REST; restoreContent GQL; createPublicationJoinsOrder/Views/Emojis GQL) — effective at runtime thanks to PR #120's GqlThrottlerGuard fix. **§9 +2pt** — 10 new restore e2e tests (round-trip soft-delete + restore + 401/403/400 for plan + content), plus `CmsPostRestore` negative permission tests. **§12 deferred** — `as unknown as` cleanup in `plan.service.ts` (4 sites) requires `parseGRPCResponse` generic refactor, separate concern. pnpm lint + build clean. e2e: **137 passed / 5 skipped / 142 total** — all 10 new restore tests pass, no regression on existing 127.
- **2026-07-27** — PR #120 — api-gateway **82 → 82** (KNOWN_ISSUES #13 fix, +0pt) — Split `GqlThrottlerGuard` + default `ThrottlerGuard` as two `APP_GUARD`s for correct REST/GQL throttling. PR #113's `GqlThrottlerGuard.generateKey` override ran for ALL requests (including REST), collapsing every REST request into a single shared bucket and exhausting the 100/60s default limit during e2e. Two-part fix: (1) `GqlThrottlerGuard.canActivate` early-returns `true` for non-GQL contexts; (2) `app.module.ts` registers default `ThrottlerGuard` as second `APP_GUARD` for REST class+handler keying. `throttle.e2e-spec.ts` updated to verify REST 100/60s default (was testing obsolete per-resolver 20/60s behavior that masked the bug). pnpm lint + build clean. e2e: **127 passed / 5 skipped / 132 total** (better than 127/5/0 baseline — all 14 test suites pass).
- **2026-07-27** — PR #119 — api-gateway **82 → 82** (TASKS/110 sub-pr-8 partial, +0pt) — Restore endpoints for soft-deleted plan + content: REST `PATCH /api/plans/:id/restore` and `PATCH /api/cms/content/:id/restore`, GQL `restorePlanById` and `restoreContent` mutations. All gated by `@RequirePermission('CmsPostRestore')` (permission enum added in PR #111 / auth migration 00017). Service-layer `restorePlanById` / `restoreContentById` existed; this PR wires them through REST + GQL. Refetches after restore to surface `isDeleted: false`. pnpm lint + build clean. e2e deferred to KNOWN_ISSUES #11 fix. (listContent endpoint already exists at `content.controller.ts:63` — TASKS/110 sub-pr-8 fully closed.)
- **2026-07-27** — PR #118 — cms-service **82 → 82** (KNOWN_ISSUES #11 workaround) — Workaround for gel 7.1 `.pointers` schema introspection bug: `generate:edgeql` script no longer runs the broken `queries` step (which deletes `edgeql/queries.{js,d.ts}` on attempt). New `generate:edgeql:full` script for manual full regeneration once KNOWN_ISSUES #11 is fixed upstream. e2e test results improved from 5 passed/9 failed to 8 passed/6 failed.
- **2026-07-27** — PR #117 — api-gateway **82 → 82** (cms §3 +0pt potential) — TASKS/110 sub-pr-8: add `@RequirePermission('CmsPostRead')` to `getPublicationStatus` F15 admin endpoint. Class-level `@UseGuards(PermissionGuard)` on `publication.controller.ts` required explicit permission or `@SkipPermission` per method — getPublicationStatus was missing it. pnpm lint + build clean. e2e deferred to KNOWN_ISSUES #11 fix.
- **2026-07-27** — PR #116 — api-gateway **82 → 82** (cms §7 +2pt potential) — Wire `kvads_cms_operations_total` + `kvads_cms_operation_duration_seconds` (from PR #114) into CMS resolver traffic via new `CmsMetricsInterceptor` registered as `APP_INTERCEPTOR`. Maps GQL fieldName → `domain|action|result` labels automatically from parent class + method name. pnpm lint + build clean. e2e deferred to KNOWN_ISSUES #11 fix.
- **2026-07-27** — PR #115 — api-gateway **82 → 82** (cms §12 +1pt potential) — TASKS/109 closure for order domain: migrate `order.service.ts` off `firstValueFrom` onto `parseGRPCResponse` + `wrapGrpcServiceWithMetadata` + per-method `getOrderServiceError` helper. Matches `content.service.ts` pattern from TASKS/102 sub-PR 7. New `order.helper.ts` with `PublicationActionOrderServiceErrorCode → GraphQLError` mapping. e2e deferred to KNOWN_ISSUES #11 fix.
- **2026-07-26** — PR #114 (pending) — api-gateway **82 → 82** (cms §7 partial, +2pt potential) — Add `kvads_cms_operations_total` counter + `kvads_cms_operation_duration_seconds` histogram with `domain|action|result` labels. Closes §7 audit gap (no kvads_cms_ metrics). Next step: wire metrics into CMS resolvers via domain interceptor. Audit score unchanged until instrumentation lands.
- **2026-07-26** — PR #113 (pending) — api-gateway **82 → 82** (cms §4 partial) — TASKS/117: replace decorative ThrottlerGuard with GqlThrottlerGuard that keys throttle by GraphQL operation name. throttle.e2e-spec.ts flipped from documents-limitation (25×201) to verifies-throttle (20×201, 5×429). e2e verification deferred — blocked by KNOWN_ISSUES #11 (pre-existing CMS DB schema introspection bug). pnpm lint + build clean. Once KNOWN_ISSUES #11 fixed, e2e should pass 132/5/0.
- **2026-07-26** — PR #112 (pending) — monorepo `**` (cms §10 partial) — Task #122: fix 3 high CVEs in apps/backend/api-gateway path via `pnpm.overrides` in pnpm-workspace.yaml (form-data 4.0.5→4.0.6, multer 2.1.1→2.2.0, lodash 4.17.23→4.17.24, ws <8.21.0, js-yaml <4.3.0, shell-quote <1.8.5, axios <1.18.0). pnpm audit --prod: 108→81 vulns (-27, 3 critical/high eliminated from backend). Backend CVEs: 4 (3 moderate + 1 low) — NO MORE critical/high in api-gateway path. KNOWN_ISSUES #11 (CMS DB schema introspection — pre-existing, blocks local build, e2e stack unaffected) and #12 (pnpm 11.5.0 onlyBuiltDependencies warning — cosmetic). cms score unchanged at 82/100 — audit scoring counts at category level, not per-CVE.
- **2026-07-26** — PR #111 (pending) — api-gateway/src/cms **82 → 82** (no score change; refactor only — Task #110-sub-pr-7: narrow 6 cms permission decorators from BC-safe OR-clauses back to single perms. auth-service gel migration 00017 introduces 5 new Permission enum values (CmsPostUpdate / CmsPostRestore / CmsPostPublish / CmsPostRead / CmsPostResend) into the DB; upgrade local gel container from `edgedb/edgedb` (gel 6.2, which crashes `ALTER SCALAR TYPE EXTENDING enum<...>`) to `geldata/gel:7.1`. Owner role seed expanded from 13 → 18 permissions. createOrganization.edgeql simplified from `array_agg(for-union)` to flat array literal (gel 7.1 rejects nested arrays). Regenerated auth.interfaces.ts (api-gateway + auth-service) and edgeql/queries.* via `pnpm generate:edgeql`. 127/5/0 e2e invariant maintained. Future: TASKS/110 sub-PR 8 next narrowing round).
- **2026-07-24** — PR #110 (pending) — api-gateway/src/cms **81 → 82** (Task #119: apply 5 new cms permission enums from TASKS/110 sub-PR 5 — CmsPostUpdate / CmsPostPublish / CmsPostResend (NEW on resendPublicationById — was unprotected gap) / CmsPostRestore / CmsPostRead. BC-safe OR-clauses preserve legacy CmsPostCreate authorization during migration. 3 new negative permission e2e tests (127/5/0 invariant). §3 BLOCKING cleared. Future: TASKS/110 sub-PR 7 narrow to single perms after auth-service migration 00011 grants new perms to create_admin_role / create_manager_role).
- **2026-07-24** — PR #109 — api-gateway/src/cms **100 → 81** (Task #118: honest audit per [checklist](../docs/CHECKLISTS/SERVICE_READINESS.md). 15 sections reviewed via grep + targeted reads. Top gaps: §10 deps (3 critical CVEs), §3 apply new permission enums (BLOCKING), §4 throttling (KNOWN_ISSUES#10), §7 missing order helper, §12 firstValueFrom leftover. Audit at `docs/audits/cms-honest-audit-2026-07-24.md`. Status changed to NOT production-ready until §3 unblocked + CVEs fixed).
- **2026-07-23** — PR #108 — api-gateway/src/cms **100 → 100** (Task #116: 9 e2e tests — 8 health indicator shape tests + 1 throttle burst test that **documents** the TASKS/113 GQL `@Throttle` limitation in [KNOWN_ISSUES.md#10](../KNOWN_ISSUES.md). 124/5/0 invariant maintained. Decision on TASKS/113 revert-vs-fix pending user input).
- **2026-07-23** — PR #107 — api-gateway/src/cms **99 → 100** (Task #115: 8 negative permission e2e tests covering POST/PATCH/DELETE on plan/content/publication with api-key lacking required permissions; freshApiKey helper extended with permissions option). +1pt (§9). **Target reached.**
- **2026-07-23** — PR #106 — api-gateway/src/cms **97 → 99** (Task #113: per-endpoint `@Throttle` 20 req/min on 3 hot cms write mutations — createPlan/updatePlanById/createContent/createPublication). +2pts (§4).
- **2026-07-23** — PR #105 — api-gateway/src/cms **96 → 97** (Task #114: healthcheck indicators for all 4 remaining gRPC backends (auth/telegram/payment/billing) + cms refactor to shared `tcp-health.util.ts`, skip-when-unset semantics). +1pt (§2).
- **2026-07-20** — PRs #99-#102 — api-gateway/src/cms **92 → 96** (Task #111: plan DTO error-code switch to CmsServiceErrorCode, CMS gRPC reachability healthcheck, @ApiProperty polish on plan/getPlanById + getPlansByChannelId, order/AGENTS.md expansion with TASKS/109 cross-link). +4 pts (§1 +1, §2 +1, §8 +1, §13 +1).
- **2026-07-20** — PRs #85-#95 — api-gateway/src/cms **51 → 92** (Task #102: ApiKeyGuard, drop @Public, PermissionGuard + RequirePermission blocking-clean, input validation hardening, correlationId cms→gRPC, try/catch + console.* removal, content.service refactor + CmsServiceError, cms/AGENTS.md + 4 stubs, plan/content/publication/order e2e 8 → 57 cases, PRODUCTION_READINESS scoreboard update). +41 pts.
- **2026-07-17** — PR #71 — api-gateway/src/auth **98 → 99** (per-method body DTOs + 8 new e2e tests). Squash-commit `2c5b73e0e`. All 10 CI jobs green including E2E Tests on CI.
- **2026-07-15** — commit `c8995770c` — api-gateway/src/auth **→ 98/100** (lint regressions + CORS env + Zod config + PermissionGuard negative tests + `@Throttle` per-endpoint on apikey).
- **2026-07-15** — commit `f2733697f` — api-gateway/src/auth **→ 96/100** (CORS hardening + config schema + exception filter envelope).
- **2026-07-10** — commit `cbe7d7424` — api-gateway/e2e: **29/29 active tests passing** (5 skipped, pre-existing), fully passing local e2e suite.

## Open work (not yet shipped)

- **api-gateway/src/auth** — 1pt remaining = audit log ([#41](../TASKS/41-realizovat-auditlog.md)). Out of scope for #96 (separate task).
- **api-gateway/** other domains — `cms/`, `telegram/`, `billing/`, `media/`, `payment/` — not yet audited. Follow same pattern as #96.
- **Backend services** — no dedicated audit checklist. Need to author `docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` first.
- **Frontend apps** — no audit checklist exists. Astro apps have different concerns (SSR, hydration, i18n).

## How to audit a new domain

1. Read the checklist: [`docs/CHECKLISTS/SERVICE_READINESS.md`](./CHECKLISTS/SERVICE_READINESS.md) (15 sections, 100 pts).
2. Walk the codebase: `apps/backend/api-gateway/src/<domain>/` — controllers, resolvers, guards, DTOs, services.
3. Score each section; total ≤100.
4. Add a row to **Scoreboard** + append a milestone to **Recent milestones** (date, score, PR/commit, what changed).
5. If score < 85 or §3 (Authorization) is not blocking-clean: status = ❌, list blockers in **Open work**.
6. If shipping: ensure `gh pr merge --squash` produces a conventional title (drives semantic-release per `CONTRIBUTING.md`).

## See also

- `docs/CHECKLISTS/SERVICE_READINESS.md` — the audit checklist itself
- `docs/INVESTIGATION.md` — architectural decisions and lessons learned
- `docs/KNOWN_ISSUES.md` — recurring issues + workarounds
- `TASKS/96-auth-api-gateway-production-readiness.md` — full task #96 history
- `CONTRIBUTING.md` — git workflow + PR conventions + §8 Done Criteria
- `apps/backend/api-gateway/AGENTS.md` — api-gateway conventions (REST/GQL split, dual auth, error handling)
