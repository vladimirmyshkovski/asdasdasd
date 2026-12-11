import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import { Observable, throwError, timeout } from 'rxjs';
import { rpcError } from '../rpc-error';

interface GrpcCallWithDeadline {
  getDeadline?: () => number;
}

/**
 * Honour the deadline the client attached to the RPC.
 *
 * Nest's gRPC server invokes the handler with `(request, metadata, call)`, so
 * the `ServerUnaryCall` (`call.getDeadline()`) is the third argument — not
 * reachable through `switchToRpc()`. Calls without a deadline are left alone
 * (gRPC treats `Infinity` as "none"); a finite deadline that already passed is
 * rejected before any DB work, and a handler that outlives the deadline is
 * answered with `DEADLINE_EXCEEDED`.
 *
 * shortcut: the handler itself is not cancelled, only its response — a Gel
 * query already in flight runs to completion, so upgrade to `statement_timeout`
 * if abandoned queries ever become a load problem.
 */
@Injectable()
export class GrpcDeadlineInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const call = context.getArgs()[2] as GrpcCallWithDeadline | undefined;
    const deadline = call?.getDeadline?.();
    if (typeof deadline !== 'number' || !Number.isFinite(deadline)) {
      return next.handle();
    }

    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) {
      return throwError(() =>
        rpcError('Deadline exceeded', status.DEADLINE_EXCEEDED),
      );
    }

    return next.handle().pipe(
      timeout({
        each: remainingMs,
        with: () =>
          throwError(() =>
            rpcError('Deadline exceeded', status.DEADLINE_EXCEEDED),
          ),
      }),
    );
  }
}
