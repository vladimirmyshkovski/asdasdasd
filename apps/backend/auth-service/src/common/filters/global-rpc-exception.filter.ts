import {
  Catch,
  RpcExceptionFilter,
  ArgumentsHost,
  Logger,
} from '@nestjs/common';
import { Metadata, status } from '@grpc/grpc-js';
import { Observable, throwError } from 'rxjs';
import { RpcException } from '@nestjs/microservices';
import { captureException } from '@kvads/sentry-module';

const REQUEST_ID_HEADER = 'x-request-id';

/**
 * Request id the gateway put on the call, if any. Used for the log line and
 * the Sentry tag so an auth-side failure can be matched to the request that
 * caused it.
 */
function requestIdOf(host: ArgumentsHost): string | undefined {
  try {
    const metadata = host.switchToRpc().getContext<Metadata>();
    const raw = metadata?.get?.(REQUEST_ID_HEADER)?.[0];
    return typeof raw === 'string' ? raw : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Translate unhandled errors into proper gRPC status codes, log them with the
 * request id and report them to Sentry.
 * Without this, NestJS defaults unhandled errors to status UNKNOWN (2),
 * losing context. `RpcException` instances pass through unchanged (they
 * already carry a structured code/message) and are not logged as failures —
 * except `INTERNAL`, which means an infrastructure failure the service did
 * not anticipate.
 */
@Catch()
export class GlobalRpcExceptionFilter implements RpcExceptionFilter {
  private readonly logger = new Logger(GlobalRpcExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): Observable<unknown> {
    const requestId = requestIdOf(host);
    if (exception instanceof RpcException) {
      return throwError(() => {
        const error = exception.getError();
        const code =
          typeof error === 'object' && error !== null && 'code' in error
            ? Number(error.code)
            : status.INTERNAL;
        if (code === status.INTERNAL) {
          this.report(exception, requestId);
        }
        if (typeof error === 'object' && error !== null) {
          return {
            code,
            message:
              'message' in error ? String(error.message) : 'Internal error',
          };
        }
        return {
          code,
          message: typeof error === 'string' ? error : 'Internal error',
        };
      });
    }
    if (exception instanceof Error) {
      this.logger.error(
        `[${requestId ?? '-'}] ${exception.message}`,
        exception.stack,
      );
      this.report(exception, requestId);
      return throwError(() => ({
        code: status.INTERNAL,
        message: exception.message,
      }));
    }
    this.logger.error(
      `[${requestId ?? '-'}] Unhandled non-Error exception: ${String(exception)}`,
    );
    return throwError(() => ({
      code: status.INTERNAL,
      message: 'Internal error',
    }));
  }

  private report(exception: unknown, requestId?: string): void {
    captureException(exception, {
      requestId: requestId ?? 'none',
      service: 'auth-service',
    });
  }
}
