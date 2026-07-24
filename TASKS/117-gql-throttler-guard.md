# Task #117: GqlThrottlerGuard — make @Throttle actually work on GraphQL

**Status**: 🔴 Blocked — known limitation (see KNOWN_ISSUES.md#10)
**Branch**: TBD (`feature/117-gql-throttler-guard` from `develop`)
**Score impact**: +2pt §4 (currently scored but DECORATIVE per #10) — honest fix restores trust in the +2pt
**Related**: TASKS/113 (commit `ae3686d96`, PR #106) added `@Throttle` decorators that don't actually throttle; this task makes them real.

## TL;DR

The `@Throttle({ default: { limit, ttl } })` decorator on GQL resolver methods has **no runtime effect** because NestJS's `ThrottlerGuard` differentiates requests by HTTP route, but all GraphQL operations share `/graphql`. Fix: write a `GqlThrottlerGuard` that reads `Info.operation` from the GraphQL execution context and uses `${operationName}:${ip}` as the throttle key.

## Files

| File | Status | Purpose |
|------|--------|---------|
| `apps/backend/api-gateway/src/auth/guards/gql-throttler.guard.ts` | NEW | `GqlThrottlerGuard extends ThrottlerGuard`, override `getRequestResponse()` / `handleRequest()` |
| `apps/backend/api-gateway/src/app.module.ts` | MODIFY | Register `GqlThrottlerGuard` as `APP_GUARD` (replacing `ThrottlerGuard` for GQL routes — or both, layering) |
| `apps/backend/api-gateway/test/throttle.e2e-spec.ts` | MODIFY | Flip assertion: now expects `[0..19] = 201, [20..24] = 429` (per-endpoint actually fires) |
| `KNOWN_ISSUES.md#10` | MODIFY | Mark resolved, move to "history" or update title |

## Estimated effort

50-100 LOC + test flip. ~1-2 hours including e2e validation.

## Success criteria

- [ ] Burst test (`test/throttle.e2e-spec.ts`) sends 25 mutations, expects 201×20 then 429×5
- [ ] GQL `mutation { createPlan }` from same IP counts toward the 20/min limit
- [ ] REST endpoints still use the regular `ThrottlerGuard` (don't regress)
- [ ] Lint + build + e2e 124+(1 flipped test) all green
- [ ] Honest score gain: §4 from decorative 5/5 to working 5/5 (visible only on next audit pass)

## Out of scope

- Per-user throttling (single-tenant for now)
- Custom limits per operation (current @Throttle(20/min) is the only config)
- Redis-backed throttle storage (in-memory is fine until multi-instance)

## Decision precedence

If this fix is too risky for the current sprint, alternative is to **revert TASKS/113** (PR #106 = `ae3686d96`) — removes the false-confidence decorators, cms returns to 99/100 (audit would show §4 honestly unfilled).
