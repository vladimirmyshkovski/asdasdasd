import { Metadata } from '@grpc/grpc-js';
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Observable } from 'rxjs';
import { runWithCorrelationId } from '../correlation';

export const CORRELATION_ID_METADATA_KEY = 'x-request-id';

/**
 * Picks up `x-request-id` from the caller (api-gateway forwards its request
 * id) or generates one, so logs and Sentry events can be traced end to end.
 */
@Injectable()
export class CorrelationIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const metadata = context.switchToRpc().getContext<Metadata>();
    const values = metadata?.get?.(CORRELATION_ID_METADATA_KEY) ?? [];
    const correlationId =
      typeof values[0] === 'string' && values[0] ? values[0] : randomUUID();

    // Run the handler subscription inside the ALS scope; Nest subscribes after
    // intercept() returns, so a plain wrapper would lose the context.
    return new Observable((subscriber) =>
      runWithCorrelationId(correlationId, () =>
        next.handle().subscribe(subscriber),
      ),
    );
  }
}
