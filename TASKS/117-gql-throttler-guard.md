# Task #117: GqlThrottlerGuard — make @Throttle actually work on GraphQL

**Status**: ✅ **RESOLVED** by PR #120 (commit `e18552b96`, merged 2026-07-28)
**Branch**: ~~`feature/117-gql-throttler-guard`~~ — closed; PR #120 supersedes
**Score impact**: §4 honest fix shipped (visible on next audit pass — +2pt realized)
**Related**: TASKS/113 (commit `ae3686d96`, PR #106) added `@Throttle` decorators that didn't actually throttle; PR #120 fixed the underlying guard registration.

---

## Resolution

PR #120 registered **two** `APP_GUARD`s — default `ThrottlerGuard` for REST, `GqlThrottlerGuard` for GQL with `canActivate` early-return for non-GQL. The GqlThrottlerGuard overrides `generateKey()` to use `${resolverMethodName}-${ip}` instead of the default `${req.route.path}-${ip}` (which collapsed to `/graphql` for every GQL op).

This makes the §4 `@Throttle` decorators effective for GQL — including the 10 new ones added by PR #131 (audit-closure batch).

KNOWN_ISSUES.md #13 (created 2026-07-28) was the original entry; PR #120 update moved it to RESOLVED.

## Follow-up (deferred)

- **TASKS/133** — architectural cleanup: drop dual APP_GUARDs, scope `GqlThrottlerGuard` to `@UseGuards` on GQL resolver classes. Risk reduction, no behavior change. Separate PR.
- Audit-log integration for throttler events — out of scope, falls under TASKS/41.

---

## Original TL;DR (historical, for context)

The `@Throttle({ default: { limit, ttl } })` decorator on GQL resolver methods has **no runtime effect** because NestJS's `ThrottlerGuard` differentiates requests by HTTP route, but all GraphQL operations share `/graphql`. Fix: write a `GqlThrottlerGuard` that reads `Info.operation` from the GraphQL execution context and uses `${operationName}:${ip}` as the throttle key.

~~## Files~~ (historical — see PR #120 for actual files changed)

| File | Status | Purpose |
|------|--------|---------|
| `apps/backend/api-gateway/src/auth/guards/gql-throttler.guard.ts` | NEW (in PR #120) | `GqlThrottlerGuard extends ThrottlerGuard`, override `generateKey()` |
| `apps/backend/api-gateway/src/app.module.ts` | MODIFY (in PR #120) | Register `GqlThrottlerGuard` as second `APP_GUARD` |
| `apps/backend/api-gateway/test/throttle.e2e-spec.ts` | unchanged | GQL burst test (regression) |
| `KNOWN_ISSUES.md#13` | RESOLVED (PR #120) | Moved to resolved history |