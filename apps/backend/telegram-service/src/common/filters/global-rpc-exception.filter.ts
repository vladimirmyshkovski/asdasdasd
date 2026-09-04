import { Catch, RpcExceptionFilter, ArgumentsHost } from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import { Observable, throwError } from 'rxjs';
import { RpcException } from '@nestjs/microservices';

/**
 * T2.8 — translate unhandled `throw new Error(...)` (117 sites in
 * telegram-service) into proper gRPC status codes. Without this,
 * NestJS defaults unhandled errors to status UNKNOWN (2), losing
 * context. With this filter, raw Error → status INTERNAL (13) with
 * the error message preserved.
 *
 * RpcException instances pass through unchanged (they already carry
 * a structured code/message).
 */
@Catch()
export class GlobalRpcExceptionFilter implements RpcExceptionFilter {
  catch(exception: unknown, _host: ArgumentsHost): Observable<unknown> {
    if (exception instanceof RpcException) {
      return throwError(() => {
        const error = exception.getError();
        if (typeof error === 'object' && error !== null) {
          return {
            code: 'code' in error ? Number(error.code) : status.INTERNAL,
            message:
              'message' in error ? String(error.message) : 'Internal error',
          };
        }
        return {
          code: status.INTERNAL,
          message: typeof error === 'string' ? error : 'Internal error',
        };
      });
    }
    if (exception instanceof Error) {
      return throwError(() => ({
        code: status.INTERNAL,
        message: exception.message,
      }));
    }
    return throwError(() => ({
      code: status.INTERNAL,
      message: 'Internal error',
    }));
  }
}
