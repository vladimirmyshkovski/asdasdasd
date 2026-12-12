import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { rpcCounter } from './rpc-metrics';

/** Count every RPC the service answers, including ones that end in an error. */
@Injectable()
export class RpcMetricsInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const method = context.getHandler()?.name ?? 'unknown';
    return next.handle().pipe(
      tap(() => rpcCounter.inc({ method, result: 'success' })),
      catchError((error: unknown) => {
        rpcCounter.inc({ method, result: 'error' });
        return throwError(() => error);
      }),
    );
  }
}
