import {
  Catch,
  RpcExceptionFilter,
  ArgumentsHost,
  Logger,
} from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import { Observable, throwError } from 'rxjs';
import { RpcException } from '@nestjs/microservices';
import { captureException } from '@kvads/sentry-module';
import { getCorrelationId } from '../correlation';

/**
 * Translate unhandled errors into gRPC INTERNAL and keep internals out of the
 * response. Raw messages (EdgeQL/DB text, stack details) are logged here and
 * never sent to the caller. `RpcException` passes through unchanged: it
 * already carries a deliberate code/message (e.g. PERMISSION_DENIED from the
 * organization interceptor).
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
    const correlationId = getCorrelationId();
    const prefix = correlationId ? `[${correlationId}] ` : '';
    if (exception instanceof Error) {
      this.logger.error(`${prefix}${exception.message}`, exception.stack);
    } else {
      this.logger.error(
        `${prefix}Unhandled non-Error exception: ${String(exception)}`,
      );
    }
    if (process.env.SENTRY_DSN) {
      captureException(
        exception,
        correlationId ? { correlationId } : undefined,
      );
    }
    return throwError(() => ({
      code: status.INTERNAL,
      message: 'Internal error',
    }));
  }
}
