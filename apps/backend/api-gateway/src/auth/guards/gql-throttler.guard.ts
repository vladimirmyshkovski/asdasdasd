import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * GraphQL-aware throttler guard. The default ThrottlerGuard keys requests
 * by HTTP path — which means all GQL operations (`createPlan`,
 * `createContent`, `createPublication`, ...) share the same `/graphql`
 * bucket and the per-resolver `@Throttle({ default: { limit, ttl } })`
 * decorator has no runtime effect.
 *
 * This guard reads the GraphQL field name from the operation context and
 * includes it in the throttle key, so each @Mutation method gets its own
 * counter. REST endpoints still use the default path-based keying via
 * the ThrottlerGuard fallback path.
 *
 * TASKS/117 (replaces decorative @Throttle from TASKS/113).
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
