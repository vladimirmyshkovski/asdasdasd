# Task #133: Refactor GqlThrottlerGuard — scope to GQL resolvers (clean architecture)

**Status:** 🔴 Backlog — surfaced during PR #120 review (2026-07-28)
**Branch:** TBD (suggest `feature/133-throttler-scoped-providers`)
**Scope:** `apps/backend/api-gateway/src/auth/guards/`, `cms.module.ts`, `app.module.ts`

---

## TL;DR

PR #120 fixed the immediate throttling bug (KNOWN_ISSUES #13) by registering **two** `APP_GUARD`s — default `ThrottlerGuard` for REST, `GqlThrottlerGuard` for GQL with `canActivate` early-return for non-GQL. This works correctly but has architectural smell:

- `GqlThrottlerGuard` is registered as `APP_GUARD` (global) despite name implying GQL-only scope
- The early-return in `canActivate` is defensive code that hides the design flaw
- For new developers, "why do we have two global guards?" requires explanation

**Clean fix:** Scope `GqlThrottlerGuard` to GQL resolvers only (via `CmsModule` providers + `@UseGuards` on resolver classes), drop it from `APP_GUARD`. Default `ThrottlerGuard` becomes the sole `APP_GUARD`.

---

## Why it's not blocking

PR #120 already achieves correct runtime behavior:
- REST: default `ThrottlerGuard` runs → 100/60s class+handler keying
- GQL: default `ThrottlerGuard` runs (100/60s class+handler) + `GqlThrottlerGuard` runs (per `@Throttle` decorator via fieldName keying)

Both increments — REST only sees the first, GQL sees both (the decorator's stricter limit wins).

This works but is wasteful for GQL: default guard is running unnecessarily with its 100/60s bucket. The architectural cleanup removes that waste.

---

## Proposed implementation

### 1. Remove GqlThrottlerGuard from APP_GUARD

```diff
// apps/backend/api-gateway/src/app.module.ts
   providers: [
     { provide: APP_GUARD, useClass: ThrottlerGuard },
-    { provide: APP_GUARD, useClass: GqlThrottlerGuard },
   ],
```

### 2. Drop the early-return defensive code from canActivate

```diff
// apps/backend/api-gateway/src/auth/guards/gql-throttler.guard.ts
-  async canActivate(context: ExecutionContext): Promise<boolean> {
-    if (context.getType<string>() !== 'graphql') {
-      return true;
-    }
-    return super.canActivate(context);
-  }
-
   protected generateKey(context, suffix, name): string {
     const gqlCtx = GqlExecutionContext.create(context);
     const info = gqlCtx.getInfo();
     const operationName = info?.fieldName ?? 'unknown';
     return `${name}-${operationName}-${suffix}`;
   }
```

`GqlThrottlerGuard` now trusts the context is GQL (no defensive check needed).

### 3. Register GqlThrottlerGuard in CmsModule

```diff
// apps/backend/api-gateway/src/cms/cms.module.ts
+import { GqlThrottlerGuard } from '../auth/guards/gql-throttler.guard';

 @Module({
   imports: [...],
   providers: [
+    GqlThrottlerGuard,
     // ... existing resolver providers
   ],
 })
 export class CmsModule {}
```

### 4. Apply `@UseGuards` on GraphQL resolver classes

```diff
// apps/backend/api-gateway/src/cms/plan/plan.resolver.ts
 @Resolver(() => PlanModel)
+@UseGuards(GqlThrottlerGuard)
 export class PlanResolver { ... }
```

Files to touch (4 GQL resolver classes):
- `cms/plan/plan.resolver.ts`
- `cms/content/content.resolver.ts`
- `cms/publication/publication.resolver.ts`
- `cms/order/order.resolver.ts`

### 5. Update JSDoc on GqlThrottlerGuard

Reflect new scoped registration:
```
This guard is scoped to GraphQL resolvers via `@UseGuards(GqlThrottlerGuard)`
on each Resolver class. The default ThrottlerGuard (registered as APP_GUARD)
still applies for all requests including GQL, but the per-resolver `@Throttle`
decorator values take precedence via this guard's fieldName keying.
```

---

## Verification

- `pnpm lint` clean
- `pnpm build` clean
- `pnpm test:e2e:local:teardown` — must still pass **127/5/0/132**
- Specifically `test/throttle.e2e-spec.ts` must still pass (REST 25 plan creates → 25× 201)

---

## Risks

1. **Resolver coverage** — must add `@UseGuards` to ALL 4 GQL resolver classes. Missing one creates an unthrottled GQL endpoint (security regression).
2. **Test isolation** — `test/throttle.e2e-spec.ts` is the only test that explicitly verifies throttling behavior; other tests implicitly rely on it (don't make 100+ requests to one endpoint).
3. **Other GQL modules** — currently only `CmsModule` has GQL resolvers registered in Apollo. If other modules (Media/Telegram/Payment/Billing/Apikey) add GQL resolvers later, they need the same `@UseGuards` treatment. **Mitigation:** add a CI lint rule that fails if any `@Resolver` class lacks `@UseGuards(GqlThrottlerGuard)`.

---

## Out of scope

- Audit-log integration (TASKS/41)
- Rate-limit headers (`X-RateLimit-*`) — separate task if needed
- Redis-backed ThrottlerStorage (currently in-memory per-pod) — separate infra task

---

## Score impact

+0pt (architectural cleanup, not a scoring section improvement). **Risk reduction:** removes the "two global guards, why?" question for future maintainers.

---

## Open Questions

1. **Module-level vs global registration** — is `CmsModule.providers` the right place, or should it be a separate `GqlThrottlerModule` that other modules can import?
2. **Decorator vs custom guard wrapper** — keep `@UseGuards(GqlThrottlerGuard)` per resolver, or introduce `@GqlResolver()` composite decorator that bundles `@Resolver() + @UseGuards(GqlThrottlerGuard)`?
3. **CI lint rule** — write a custom ESLint rule, or a simpler codegen script that verifies coverage?
