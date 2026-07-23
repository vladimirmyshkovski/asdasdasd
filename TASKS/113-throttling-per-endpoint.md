# Task #113: Per-endpoint @Throttle on hot cms write endpoints

**Status**: 🟡 In progress
**Branch**: `feature/113-throttling-per-endpoint` (from develop)
**Scope**: `apps/backend/api-gateway/src/cms/{plan,content,publication}/*.resolver.ts`
**Score impact**: +2pt cms §4 (per-endpoint `@Throttle`) → cms 97 → **99/100** (target)

## TL;DR

api-gateway has a global `ThrottlerGuard` (`APP_GUARD`, 100 req/60s). The rubric
§4 wants per-endpoint throttling on hot write endpoints. Add `@Throttle` decorators
to the 3 hottest cms mutations so a noisy client can't burn the 100-req budget
shared with everything else (auth/me, etc.).

## Hot endpoints to throttle

| Resolver method | GQL | REST equivalent | Why hot |
|---|---|---|---|
| `PlanResolver.updatePlanById` | `mutation { updatePlanById }` | PATCH /plans/:id | Most common admin action (rename, retarget) |
| `ContentResolver.createContent` | `mutation { createContent }` | POST /cms/content | New content = expensive (edges, schedule) |
| `PublicationResolver.createPublication` | `mutation { createPublication }` | POST /cms/publications | Triggers schedule worker |

Reads (queries) and deletes are deliberately NOT throttled — the rubric §4
is about write hotspots.

## Throttle config

`@Throttle({ default: { limit: 20, ttl: 60_000 } })` — 20 req/min per IP per
endpoint. Strict enough to catch abuse, loose enough for legitimate admin use
(20 plan edits/min is plenty for any human).

## Files

| File | Status | Change |
|------|--------|--------|
| `cms/plan/plan.resolver.ts` | MODIFY | Add `@Throttle` to `updatePlanById` (and `createPlan` for symmetry) |
| `cms/content/content.resolver.ts` | MODIFY | Add `@Throttle` to `createContent` (and `updateContentById`) |
| `cms/publication/publication.resolver.ts` | MODIFY | Add `@Throttle` to `createPublication` |
| `TASKS/113-throttling-per-endpoint.md` | NEW | this file |

## Success criteria

- [ ] `pnpm --filter @kvads/api-gateway lint` — 0 errors
- [ ] `pnpm --filter @kvads/api-gateway build` — exit 0
- [ ] `pnpm test:e2e:local:teardown` — invariant 107/5/0 maintained
- [ ] Burst test: 25 mutations in 60s → 21st-25th return 429 (or graphql-throttler-mapped error)
- [ ] PR body includes `chat-confirm: yes obtained 2026-07-23 (Давай).`

## Score after merge

- cms: 97 → **99/100** (target reached)
- Audit log (TASKS/41) — DEFERRED cross-service

## Out of scope

- Reads/queries (not hot)
- Deletes (low frequency)
- Reads of sub-fields (publications, channel, startDate, endDate) — sub-resolvers
- Per-organization throttling (overkill, single-tenant for now)
- Redis-backed throttle storage (in-memory is fine until we go multi-instance)
