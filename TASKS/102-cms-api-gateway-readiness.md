# Task #102: cms API Gateway production-readiness (post-#97 audit, multi-PR plan)

**Status**: 🟡 Backlog — ready for approval
**Branch**: `feature/102-cms-api-gateway-readiness` (12 atomic sub-PRs from `develop`)
**Plan**: [`.omo/plans/102-cms-api-gateway-readiness.md`](../../.omo/plans/102-cms-api-gateway-readiness.md) (full task breakdown)
**Audit**: [`.omo/drafts/97-cms-api-gateway-readiness-audit.md`](../../.omo/drafts/97-cms-api-gateway-readiness-audit.md) (51/100 → 99/100)
**Predecessors**: Task #96 (auth production-readiness) ✅ DONE — reference implementation pattern; Task #93 (cms-api-gateway-readiness) ✅ DONE — closed F11/F8/F15 hardening (backend-side only, did not touch api-gateway)

**Sibling**: Task #93 — assumed cms IS production-ready, which was wrong. Task #102 closes the api-gateway-side gaps.

---

## TL;DR

`apps/backend/api-gateway/src/cms/` is at **51/100** per the SERVICE_READINESS checklist. Three blocking issues:

1. **🔴 §3 — REST controllers completely UNAUTHENTICATED.** `plan.controller.ts`, `content.controller.ts`, `publication.controller.ts`, `order.controller.ts` have ZERO `@UseGuards`. Added in PR #62, #63, #81 without auth wiring.
2. **🔴 §3 — 6 stray `@Public()` in resolvers**, contradicted by `@UseGuards(GqlAuthGuard, ...)` on the same methods.
3. **🔴 §9 — ZERO e2e tests** for cms anywhere in `tests/e2e/`.

**Plan:** 12 atomic sub-PRs (matches auth's task #96 pattern), each ≤200 LOC delta, projected to land cms at **99/100** (matching auth; 1pt reserved for audit log = separate TASKS/41 sub-bullet).

**Quick-start:** Approve this plan → branch `feature/102-cms-api-gateway-readiness` from `develop` → execute tasks 1 → 12 in order. Each sub-PR follows per-sub-PR §8 chat-confirm + squash-merge with conventional title.

---

## Open Decisions (block before code starts)

Need user input on these 5 questions before sub-PR 1 can begin. See plan §"Open decisions" for full context.

1. **REST auth strategy** — `ApiKeyGuard` (proven, recommended) vs new `JwtRestAuthGuard`?
2. **New permission names** — `listContent`, `restorePlan`, `restoreContent`, `resendPublication`, `getPublicationStatus`. Where defined?
3. **`content.service.ts` refactor** — switch from `Observable + firstValueFrom` to `parseGRPCResponse()` (recommended: yes)?
4. **Test framework** — supertest only (auth pattern), or include GQL client for resolver coverage?
5. **Audit log** — implement here, or leave as separate TASKS/41-cms sub-bullet (auth's pattern; recommended: leave out)?

---

## Tasks (12 total)

See full plan for per-task breakdown. Summary table:

| # | Type | Title | LOC Δ | Section Δ |
|---|------|-------|-------|-----------|
| 1 | chore | Branch from develop | — | — |
| 2 | fix | sub-PR 1: REST auth wiring (`@ApiKeyGuard` + `@ApiBearerAuth`) | ~150 | +7 §3, +2 §8 |
| 3 | refactor | sub-PR 2: `@Public()` cleanup + `JwtUserPayload` for inline user types | ~80 | +2 §1, +3 §3, +1 §13 |
| 4 | feat | sub-PR 3: PermissionGuard + new permission names | ~80 | +4 §3 (blocking-clean ✓) |
| 5 | feat | sub-PR 4: `@Query()` on GET + `@ApiProperty` + proper DTO for raw types | ~150 | +4 §6 |
| 6 | feat | sub-PR 5: correlationId propagation cms→gRPC | ~50 | +2 §2, +1 §7 |
| 7 | refactor | sub-PR 6: 4 try/catch removals + 5 console.log→logger | ~80 | +4 §7 |
| 8 | refactor | sub-PR 7: content.service firstValueFrom→parseGRPCResponse + DTOs switch to string codes | ~120 | +3 §1, +3 §12 |
| 9 | docs | sub-PR 8: cms/AGENTS.md + 4 subdomain stubs + JSDoc | ~80 | +2 §13 |
| 10 | test | sub-PR 9: e2e plan tests (28 tests) | ~250 | +5 §9, +1 §15 |
| 11 | test | sub-PR 10: e2e content/publication/order tests (30 tests) | ~350 | +4 §9, +1 §15 |
| 12 | chore | Final: lint+build+e2e+update PRODUCTION_READINESS.md | — | +1 §15 |

**Projected final: 51 + 43 = 99/100** ✓

---

## Context

cms has **4 sub-domains** (content, order, plan, publication), each with BOTH:
- GQL resolver (original, with proper `@UseGuards(GqlAuthGuard, PermissionGuard)`)
- REST controller (added in PR #62 for plan CRUD, PR #63 for content list, PR #81 for F15 resender/status) — **without auth**

audit (2026-07-20) revealed 51/100 across 15 checklist sections. The audit draft (`.omo/drafts/97-cms-api-gateway-readiness-audit.md`) is the source of truth for what needs fixing.

**Why this matters:** auth is the reference; cms is the next-largest, most user-facing domain (publications, plans, content are the actual editorial workflow). Backend services ARE production-grade (F11/F8/F15 hardened in Task #93). The api-gateway frontend is what's blocking production deployment of the cms domain.

---

## Conventions (from auth reference + project AGENTS.md)

### Commit format
`<type>(<scope>): #102 {title}` — enforced by commitlint + husky.

### PR body (REQUIRED per §8 chat-confirm)
```
chat-confirm: ✅

## Summary
<what changed>

## Scope
<files changed>

## Verification
- pnpm --filter @kvads/api-gateway lint (0 errors)
- pnpm --filter @kvads/api-gateway build (clean)
- pnpm test:e2e (all tests green)
```

### Squash merge
Conventional title (drives semantic-release). E.g. `feat(api-gateway): #102 wire ApiKeyGuard on cms REST controllers`.

### Branch
`feature/102-cms-api-gateway-readiness` → each sub-PR branches from this → squash-merge to develop → branch auto-updates for next sub-PR.

---

## Out of scope

- Audit log implementation (TASKS/41-cms sub-bullet, separate task — leaves 1pt gap matching auth)
- Backend services (cms-service, telegram-service, payment-service) — separate audit per docs/PRODUCTION_READINESS.md "Scoreboard — backend services"
- Frontend apps — different checklist (Astro SSR/hydration/i18n), separate domain
- Permission name DB migration (assume fresh permissions alongside existing)

---

## Success Criteria

- [ ] 99/100 on api-gateway/src/cms/ per docs/CHECKLISTS/SERVICE_READINESS.md
- [ ] 12 sub-PRs all merged via squash with conventional titles
- [ ] E2E: 0 failing tests, all 41 baseline + 58 new tests passing
- [ ] Lint: 0 errors
- [ ] Build: clean
- [ ] `docs/PRODUCTION_READINESS.md` scoreboard: `cms/` row updated → `99/100` with date
- [ ] `TASKS/INDEX.md`: #102 moved from Backlog → Done

---

## Risk

**Low** — pure additive hardening. No proto changes, no schema migrations, no API-breaking changes (adding auth guards to REST is hardening, not breaking). E2E tests as the hard gate catch regressions.

Per-sub-PR risk: each ≤200 LOC delta per AGENT_RULES.md 4-5 file limit. Will split further if `pnpm lint` flags scope creep.

---

## Related

- `.omo/plans/102-cms-api-gateway-readiness.md` — full plan
- `.omo/drafts/97-cms-api-gateway-readiness-audit.md` — audit detail
- `docs/CHECKLISTS/SERVICE_READINESS.md` — the rubric
- `docs/PRODUCTION_READINESS.md` — scoreboard (to update on completion)
- `TASKS/96-auth-api-gateway-production-readiness.md` — reference implementation
- `TASKS/93-cms-api-gateway-readiness.md` — sibling (closed F11/F8/F15)
- `apps/backend/api-gateway/AGENTS.md` — api-gateway conventions
- `apps/backend/api-gateway/src/auth/apikey/` — ApiKeyGuard reference implementation
