import {
  Catch,
  RpcExceptionFilter,
  ArgumentsHost,
  Logger,
} from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import { Observable, throwError } from 'rxjs';
import { RpcException } from '@nestjs/microservices';

/**
 * Translate unhandled errors into proper gRPC status codes and log them.
 * Without this, NestJS defaults unhandled errors to status UNKNOWN (2),
 * losing context. `RpcException` instances pass through unchanged (they
 * already carry a structured code/message) and are not logged as failures.
 */
@Catch()
export class GlobalRpcExceptionFilter implements RpcExceptionFilter {
  private readonly logger = new Logger(GlobalRpcExceptionFilter.name);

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
      this.logger.error(exception.message, exception.stack);
      return throwError(() => ({
        code: status.INTERNAL,
        message: exception.message,
      }));
    }
    this.logger.error(`Unhandled non-Error exception: ${String(exception)}`);
    return throwError(() => ({
      code: status.INTERNAL,
      message: 'Internal error',
    }));
  }
}
