import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request, Response } from 'express';

/**
 * GraphQL-aware throttler guard, registered as the global `APP_GUARD`.
 *
 * `ThrottlerGuard` reads the request through `switchToHttp()`, which has no
 * HTTP request in a GraphQL execution context (global guards run before
 * Apollo), so every GQL operation used to crash on `req.ip`. The real `{ req }`
 * pair lives in the GQL context, and Express keeps the response on `req.res`.
 *
 * The base `generateKey` already keys per resolver class + method, so the
 * per-method `@Throttle({...})` decorators keep working through this guard.
 */
@Injectable()
export class GqlThrottlerGuard extends ThrottlerGuard {
  protected getRequestResponse(context: ExecutionContext): {
    req: Record<string, unknown>;
    res: Record<string, unknown>;
  } {
    if (context.getType<string>() === 'graphql') {
      const { req } = GqlExecutionContext.create(context).getContext<{
        req: Request & { res?: Response };
      }>();
      return {
        req: req as unknown as Record<string, unknown>,
        res: req.res as unknown as Record<string, unknown>,
      };
    }
    return super.getRequestResponse(context);
  }
}
