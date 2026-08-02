import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * GraphQL-aware throttler guard, scoped to GraphQL resolver classes via
 * `@UseGuards(GqlThrottlerGuard)` on each `@Resolver(...)` decorator.
 * The default `ThrottlerGuard` (registered as `APP_GUARD` in app.module.ts)
 * still applies for ALL requests including GQL, but the per-resolver
 * `@Throttle({ default: { limit, ttl } })` decorator values take
 * precedence via this guard's fieldName keying.
 *
 * Why scoped registration (not APP_GUARD):
 *  - Default ThrottlerGuard keys GQL requests by resolver class + handler
 *    name, which collapses all GQL operations on a single Resolver into
 *    one bucket — per-resolver `@Throttle` decorators become decorative.
 *  - This guard overrides `generateKey` to use `${resolverMethodName}`
 *    so each @Mutation/@Query gets its own counter and decorators work.
 *  - Scoping via `@UseGuards` on the Resolver class keeps the guard
 *    opt-in: future Resolvers that don't want per-resolver throttling
 *    simply omit the decorator. The class+handler keying from the
 *    default guard still applies globally.
 *
 * Replaces the dual-APP_GUARD approach from PR #120 (TASKS/133).
 */
@Injectable()
export class GqlThrottlerGuard extends ThrottlerGuard {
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
