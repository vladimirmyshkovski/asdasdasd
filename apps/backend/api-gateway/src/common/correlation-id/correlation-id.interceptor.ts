import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable, from } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { correlationIdStorage } from './correlation-id.context';

/**
 * Per-request NestJS interceptor that wraps the downstream handler in an
 * AsyncLocalStorage scope seeded with `req.correlationId` (placed there by
 * `correlation-id.middleware.ts`).
 *
 * Any code path that runs inside the handler — including awaited gRPC
 * client calls — can then read the correlation ID via
 * `correlationIdStorage.getStore()?.correlationId` and attach it to the
 * outgoing gRPC metadata without changing service signatures.
 *
 * REST-only: GQL requests already propagate correlation differently
 * (Apollo handles its own extension), so we no-op for non-HTTP contexts
 * and let GraphQL handle propagation if/when needed.
 *
 * Registered globally via APP_INTERCEPTOR in `CorrelationIdModule`.
 */
@Injectable()
export class CorrelationIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }
    const req = context
      .switchToHttp()
      .getRequest<Request & { correlationId?: string }>();
    const correlationId = req.correlationId;
    if (!correlationId) {
      return next.handle();
    }
    // `als.run(callback)` keeps the store alive across awaits inside
    // callback; that's exactly what we need so service methods (which
    // `await parseGRPCResponse(...)`) can read it synchronously when
    // building gRPC Metadata.
    return from(
      correlationIdStorage.run({ correlationId }, () =>
        firstValueFrom(next.handle()),
      ),
    );
  }
}
