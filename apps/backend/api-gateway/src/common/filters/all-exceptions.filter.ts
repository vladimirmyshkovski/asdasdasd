import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { Request, Response } from 'express';
import {
  CORRELATION_ID_HEADER,
  CORRELATION_ID_REQUEST_KEY,
} from '../middleware/correlation-id.middleware';

/**
 * Normalized JSON error envelope:
 *
 *   {
 *     "statusCode":    400,
 *     "timestamp":     "2026-07-03T21:55:16.123Z",
 *     "path":          "/auth/members/550e...-...-...",
 *     "correlationId": "f47ac10b-58cc-4372-a567-0e02b2c3d479"
 *   }
 *
 * The `correlationId` field is populated from the `x-request-id` header
 * (or the value stashed on `req.correlationId` by `correlationIdMiddleware`)
 * so clients can include it in bug reports and operators can grep server
 * logs to reconstruct the full request timeline.
 */
export interface NormalizedErrorResponseBody {
  statusCode: number;
  timestamp: string;
  path: string;
  correlationId: string;
  message?: unknown;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    // In certain situations `httpAdapter` might not be available in the
    // constructor method, thus we should resolve it here.
    const { httpAdapter } = this.httpAdapterHost;

    const isGraphql = host.getType<string>() === 'graphql';
    // For GraphQL, `switchToHttp().getRequest()` has no underlying HTTP
    // request; the real `{ req, res }` pair lives in the GQL context.
    const gqlContext = isGraphql
      ? (GqlExecutionContext.create(
          host as unknown as Parameters<typeof GqlExecutionContext.create>[0],
        ).getContext() as { req?: Request; res?: Response } | undefined)
      : undefined;

    const ctx = host.switchToHttp();
    const request = isGraphql ? gqlContext?.req : ctx.getRequest<Request>();

    const httpStatus =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const correlationId =
      (
        request as
          | (Request & { [CORRELATION_ID_REQUEST_KEY]?: string })
          | undefined
      )?.[CORRELATION_ID_REQUEST_KEY] ??
      (request && typeof request.headers[CORRELATION_ID_HEADER] === 'string'
        ? request.headers[CORRELATION_ID_HEADER]
        : undefined) ??
      'unavailable';

    const responseBody: NormalizedErrorResponseBody & { message?: unknown } = {
      statusCode: httpStatus,
      timestamp: new Date().toISOString(),
      path: request
        ? httpAdapter.getRequestUrl(request)
        : isGraphql
          ? '/graphql'
          : 'unknown',
      correlationId,
    };

    let message: unknown;
    if (exception instanceof HttpException) {
      const res = exception.getResponse();
      responseBody.message = typeof res === 'string' ? res : res;
      const raw =
        typeof res === 'string' ? res : (res as { message?: unknown }).message;
      message = Array.isArray(raw)
        ? raw.join(', ')
        : (raw ?? exception.message);
    } else if (exception instanceof Error) {
      responseBody.message = exception.message;
      message = exception.message;
    } else {
      responseBody.message = String(exception);
      message = String(exception);
    }

    if (isGraphql) {
      // Apollo formats exceptions thrown inside the resolver pipeline; guard
      // failures happen before it, so shape the GraphQL envelope here.
      // Express keeps the response on `req.res`; the Apollo context is `{ req }`.
      const gqlResponse =
        gqlContext?.res ??
        (gqlContext?.req as (Request & { res?: Response }) | undefined)?.res;
      httpAdapter.reply(gqlResponse, { errors: [{ message }] }, HttpStatus.OK);
      return;
    }

    httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
  }
}
