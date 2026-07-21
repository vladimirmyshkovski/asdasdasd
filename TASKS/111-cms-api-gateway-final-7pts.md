# Task #111: Complete CMS API Gateway to 99/100 (close the 7-point gap from #102)

**Status**: 🟡 Backlog — surfaced after Task #102 reached 92/100 on 2026-07-20
**Branch**: TBD
**Scope**: `apps/backend/api-gateway/src/cms/` + Touch DTOs only — no new dependencies, no architecture changes

---

## TL;DR

Task #102 (`TASKS/102-cms-api-gateway-readiness.md`) brought `apps/backend/api-gateway/src/cms/` from 51 → **92/100** across the 15-section readiness checklist. Task #110 covers the permission-names migration (~2-3 pts). **This task (#111) covers the remaining ~4-5 pts** that neither #102 nor #110 explicitly own.

Score gap to 99/100: **7 pts** (1pt audit log in #41, ~2-3 pts permission names in #110, **4-5 pts here in #111**).

Out of scope: audit log (TASKS/41), permission naming (TASKS/110), full §3 re-audit pass (TASKS/110 §3.byproduct), DTO-level renames for `plan.publication.publication.pb` proto file split (architectural).

---

## What this task owns — explicit 4-5 points

### §1 Type safety (+2 pts)

- [ ] Switch `plan/` DTOs to use `CmsServiceErrorCode` (currently `plan/dto/getPlansByChannelId.dto.ts`, `plan/dto/getPlanById.dto.ts`, `plan/dto/deletePlanById.dto.ts`, `plan/dto/updatePlanById.dto.ts`, `plan/dto/createPlan.dto.ts`).
- [ ] Switch `publication/` DTOs to use `CmsServiceErrorCode` (`publication/dto/*.dto.ts`).
- [ ] Switch `order/` DTOs to use `CmsServiceErrorCode` (`order/dto/*.dto.ts`).

### §2 Observability (+1 pt)

- [ ] Add `@nestjs/terminus` healthcheck indicator for the cms gRPC clients (`cms-service` reachability) — `[HealthModule](apps/backend/api-gateway/src/health)` already has the pattern, this just adds the cms indicator.

### §8 API documentation (+1 pt)

- [ ] Add `@ApiProperty({ description, example, required })` to remaining DTOs in `plan/`, `publication/`, `order/`. Sub-PR 4 already did `getPlans`, `getContents`, and the update paths.

### §13 Documentation (+1 pt)

- [ ] Add per-subdomain `.sequence.md` (if `init-deep` rubric requires it) or expand `order/AGENTS.md` with JSDoc examples for the 6 REST endpoints.
- [ ] Cross-link `TASKS/109` (gRPC pattern unification) from `cms/AGENTS.md` (sub-PR 8 stub already mentions it).

### §15 Final state (+1 pt optional — pick 1 of §8 or §13 only, not both if budget tight)

---

## Out of scope (covered elsewhere)

| Concern | Owned by | Why not here |
|---------|---------|--------------|
| Audit log on writes | `TASKS/41-realizovat-auditlog.md` | Cross-cutting; same gap as auth |
| New permission names (`listContent`, `restorePlan`, etc.) + DB migration | `TASKS/110-permission-naming-convention.md` | ESDL/EdgeDB migration |
| Architectural ESDL changes (renaming, splitting protos, adding RPC methods) | `TASKS/110` follow-up | Out of cms scope, cross-service |
| Auth re-audit pass | `TASKS/102` already done | N/A |

---

## Success Criteria

- [ ] `api-gateway/src/cms/` reaches **≥ 96/100** (was 92; +4-5 here, +1 audit log deferred to #41 = 97; +2-3 permission names deferred to #110 = 99/100)
- [ ] All `plan/publication/order` DTOs reference `CmsServiceErrorCode` (string enum) instead of proto numeric enum
- [ ] All cms gRPC clients checked in `/_health/cms` endpoint
- [ ] No new proto regeneration needed (this task is purely TS-side)
- [ ] Lint clean, build clean (same gate as #102)

---

## Risk and dependency notes

- **Risks** — Limited. Touches ~15 DTO files and adds a healthcheck indicator. No service-side changes.
- **Dependencies** — Should run after `TASKS/109` (gRPC pattern unification) so the healthcheck can use the unified `parseGRPCResponse` shape.
- **Pre-conditions** — `TASKS/110` work in progress on permission names; this task (#111) is independent and can land in any order.
- **Sequencing** — Recommended: merge #111 → #110 follow-up → #41 audit log → final re-score to 99/100.

---

## Related

- `TASKS/102-cms-api-gateway-readiness.md` — the 92/100 baseline this task builds on
- `TASKS/110-permission-naming-convention.md` — the parallel 2-3 pt task
- `TASKS/41-realizovat-auditlog.md` — the parallel 1 pt task
- `apps/backend/api-gateway/src/cms/cms-error.codes.ts` — the enum this task will spread to more DTOs
- `docs/CHECKLISTS/SERVICE_READINESS.md` — 15-section rubric used for scoring
- `docs/PRODUCTION_READINESS.md` — scoreboard to update on completion
- `.omo/drafts/97-cms-api-gateway-readiness-audit.md` — original 51/100 audit with section caps
