import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { Request } from 'express';
import { Observable, from } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { correlationIdStorage } from './correlation-id.context';

type RequestWithContext = Request & {
  correlationId?: string;
  organizationId?: string;
  user?: {
    organizationId?: string;
    accountId?: string;
    sub?: string;
    account?: string;
  };
};

/**
 * Per-request NestJS interceptor that wraps the downstream handler in an
 * AsyncLocalStorage scope seeded with `req.correlationId` (placed there by
 * `correlation-id.middleware.ts`) and the organization resolved by the auth
 * guards (`req.organizationId`, set by `PermissionGuard`, or the API key's
 * `req.user.organizationId`).
 *
 * Any code path that runs inside the handler — including awaited gRPC
 * client calls — can then read the values via
 * `correlationIdStorage.getStore()` and attach them to the outgoing gRPC
 * metadata without changing service signatures.
 *
 * Handles both REST (`http`) and GraphQL (`graphql`) execution contexts.
 *
 * Registered globally via APP_INTERCEPTOR in `CorrelationIdModule`.
 */
@Injectable()
export class CorrelationIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const type = String(context.getType());
    let req: RequestWithContext | undefined;
    if (type === 'http') {
      req = context.switchToHttp().getRequest<RequestWithContext>();
    } else if (type === 'graphql') {
      req = GqlExecutionContext.create(context).getContext().req;
    }
    if (!req) {
      return next.handle();
    }
    const correlationId = req.correlationId;
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const accountId = req.user?.accountId ?? req.user?.sub ?? req.user?.account;
    if (!correlationId && !organizationId) {
      return next.handle();
    }
    // `als.run(callback)` keeps the store alive across awaits inside
    // callback; that's exactly what we need so service methods (which
    // `await parseGRPCResponse(...)`) can read it synchronously when
    // building gRPC Metadata.
    return from(
      correlationIdStorage.run(
        { correlationId, organizationId, accountId },
        () => firstValueFrom(next.handle()),
      ),
    );
  }
}
