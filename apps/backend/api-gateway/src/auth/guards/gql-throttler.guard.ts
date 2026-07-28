import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * GraphQL-aware throttler guard. The default ThrottlerGuard keys GQL
 * requests by resolver class + handler name — which means all GQL
 * operations on a single Resolver (`createPlan`, `updatePlanById`,
 * `deletePlanById`, ...) share one bucket and the per-resolver
 * `@Throttle({ default: { limit, ttl } })` decorator has no runtime effect.
 *
 * This guard:
 *  1. Skips REST contexts entirely (`canActivate` returns `true`) so the
 *     default `ThrottlerGuard` registered as a separate `APP_GUARD` handles
 *     REST throttling with class+handler keying (KNOWN_ISSUES #13 fix).
 *  2. For GQL contexts, keys by GraphQL field name so each @Mutation/
 *     @Query method gets its own counter and `@Throttle` decorators work.
 *
 * TASKS/117 (replaces decorative @Throttle from TASKS/113).
 *
 * Both guards run as APP_GUARDs so both REST and GQL are throttled; GQL
 * additionally gets per-resolver granularity via the fieldName key.
 */
@Injectable()
export class GqlThrottlerGuard extends ThrottlerGuard {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType<string>() !== 'graphql') {
      return true;
    }
    return super.canActivate(context);
  }

  protected generateKey(
    context: ExecutionContext,
    suffix: string,
    name: string,
  ): string {
    const gqlCtx = GqlExecutionContext.create(context);
    const info = gqlCtx.getInfo();
    const operationName = info?.fieldName ?? 'unknown';
    return `${name}-${operationName}-${suffix}`;
  }
}
