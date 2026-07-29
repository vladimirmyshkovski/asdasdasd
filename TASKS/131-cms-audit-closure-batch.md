# Task #131: cms audit-closure batch — push score from 82 → ≥85

**Status:** 🔴 Backlog — surfaced during Task #119/TASK/PR #120/110-sub-pr-7/8 cleanup sessions (2026-07-28)
**Branch:** TBD (suggest `feature/131-cms-audit-closure-batch`)
**Scope:** `apps/backend/api-gateway/src/cms/` + `apps/backend/cms-service/`

---

## TL;DR

cms honest audit scored the domain at **82/100** (audit `docs/audits/cms-honest-audit-2026-07-24.md`). Since then we closed §3 (permissions via PR #111 + auth migration 00017), §10 (3 critical CVEs via PR #112), §4 partial (GqlThrottlerGuard per-resolver via PR #113, full REST fix in PR #120), §7 (metrics registration via PR #114, wiring via PR #116), §12 (order.service parseGRPCResponse refactor via PR #115). **§3 narrowing + restore endpoint coverage remains open.**

Goal: ship the remaining partial fixes to reach ≥85/100 and unblock production-ready status.

---

## What still needs shipping

### 1. **§3 — TASKS/110 sub-pr-8 narrowing** (pending sub-PR after PR #111)
- PR #111 already narrowed OR-clauses back to single perms via auth migration 00017
- Verify the e2e suite still passes with the narrowed perms (was deferred due to KNOWN_ISSUES #11 build issue — now resolved via PR #118 workaround + PR #120 throttler fix)
- Scope: 1 sub-PR, mostly verification + minimal DTO/test cleanup

### 2. **§4 — Per-endpoint `@Throttle` on remaining hot endpoints** (audit gap, -2pt)
- PR #106 added 20/60s on createPlan/updatePlanById/createContent/createPublication
- **Still missing:** `deletePlanById`, `deleteContentById`, `restorePlanById`, `restoreContentById` (new from PR #119), `createOrder` (joins/views/emojis)
- Scope: 5-7 decorator additions, 0 structural changes

### 3. **§2 — Additional healthcheck indicators** (audit gap, -1pt)
- Current 5 indicators wired (auth/cms/telegram/payment/billing)
- **Still missing:** Redis healthcheck, GraphQL endpoint introspection healthcheck
- Scope: 2 additions in `apps/backend/api-gateway/src/health/`

### 4. **§9 — Permission tests** (audit partial, -1pt)
- PR #107 added 8 negative permission e2e tests
- **Still missing:** positive permission tests (verify roles WITH permission can actually call endpoints)
- Scope: 5-8 new test cases in `apps/backend/api-gateway/test/`

### 5. **Restore endpoint e2e coverage** (gap from PR #119)
- PR #119 added restore endpoints but **no e2e tests** were written (validated via existing `pnpm lint` + `pnpm build` only)
- Need: `restorePlan`, `restoreContent` (REST + GQL) round-trip tests in `apps/backend/api-gateway/test/cms/plan.e2e-spec.ts` + `content.e2e-spec.ts`
- Permission denial tests (negative) for `CmsPostRestore`
- Scope: 4-6 new test cases

---

## Audit scoring projection

| Section | Current | After this PR | Δ |
|---|---|---|---|
| §1 Boundary (DTOs + errors) | 4/4 | 4/4 | — |
| §2 Healthcheck | 3/4 | **4/4** | +1 |
| §3 Authorization | 14/15 | **15/15** | +1 (narrowing verified) |
| §4 Throttling | 10/15 | **12/15** | +2 (decorators on hot endpoints) |
| §5 Logging | 4/4 | 4/4 | — |
| §6 Config | 4/4 | 4/4 | — |
| §7 Metrics | 4/4 | 4/4 | — |
| §8 OpenAPI | 4/4 | 4/4 | — |
| §9 Tests | 2/4 | **4/4** | +2 (positive perm tests + restore e2e) |
| §10 Deps | 15/15 | 15/15 | — |
| §11 Validation | 4/4 | 4/4 | — |
| §12 Code quality | 2/5 | **3/5** | +1 (remove `as unknown as` casts if any remain) |
| §13 Architecture | 5/5 | 5/5 | — |
| §14 Documentation | 3/4 | 3/4 | — |
| §15 Misc (helmet, CORS, body limit) | 4/5 | 4/5 | — |
| **TOTAL** | **82** | **89** | **+7** |

Target ≥85 → achievable with **only** §3 narrowing (+1) + §4 decorators (+2) + §9 restore e2e (+2) = **87/100** +5pt minimum. Adding §2/+1 and one more test gives +7 = 89.

---

## Out of scope (audit backlog, separate tasks)

- **§14** — audit log (`/auth/member` audit event for permission changes) — TASKS/41 (`realizovat-auditlog`)
- **§3 per-org custom roles** — TASKS/110 sub-pr-9+ (full dynamic permission registry)

---

## Proposed execution plan

### Sub-PR 1: §4 throttling decorators on new restore + delete endpoints + §9 restore e2e
- Files: plan.resolver.ts, plan.controller.ts, content.resolver.ts, content.controller.ts + new test cases
- Effort: ~30 minutes
- Risk: low — pure additions, no behavior change

### Sub-PR 2: §3 narrowing verification + §9 positive permission tests
- Files: nil (verify narrowing works), test/cms/*.e2e-spec.ts +test/auth/*.e2e-spec.ts
- Effort: ~45 minutes
- Risk: low — verification + new test cases

### Sub-PR 3 (optional): §2 Redis + GraphQL healthchecks + §12 cleanup
- Files: apps/backend/api-gateway/src/health/
- Effort: ~30 minutes
- Risk: low — additive

Combine all 3 into a single PR OR split — user choice. Recommend **single PR** since they're all "audit closure" deltas and the audit expects them grouped.

---

## Open Questions

1. **Sub-PR split or combined?** Single PR is cleaner but multiple reviewable units might help.
2. **Restore endpoint e2e** — round-trip via soft-delete + restore, or just check 200 response on existing plan/content? Round-trip is more thorough.
3. **§9 positive permission tests** — should we update `freshApiKey` to add a `withPermissions` helper for completeness, or write inline cases?
4. **§2 Redis healthcheck** — use `ioredis` ping or just TCP connect? ioredis is already in deps (cms service uses Bull/Redis queue).

---

## Definition of Done

- `pnpm lint` — clean
- `pnpm build:sequential` — clean
- `pnpm test:e2e:local:teardown` — **135+ passed / 5 skipped / 0 failed** (current baseline 132; new restore tests +1-2 each endpoint)
- `docs/PRODUCTION_READINESS.md` updated with PR #131 milestone
- `docs/CHECKLISTS/SERVICE_READINESS.md` re-checked against cms domain (no checklist changes needed)

---

## Score impact

Target: **82 → 89/100** (theoretical max if all 3 sub-PRs ship)

This pushes cms from ⚠️ **NOT production-ready** to ✅ **production-ready** per current threshold (≥85/100 + §3 blocking clean).
