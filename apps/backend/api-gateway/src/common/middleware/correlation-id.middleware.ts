import { randomUUID } from 'crypto';
import type { NextFunction, Request, Response } from 'express';

/**
 * Header used for the per-request correlation ID.
 *
 * Industry-standard lowercase `x-request-id` (used by Heroku, Cloudflare,
 * AWS ALB, etc.). Echoed on the response so clients can correlate logs.
 */
export const CORRELATION_ID_HEADER = 'x-request-id';

/**
 * Property on `req` where the correlation ID is stashed for downstream
 * filters/interceptors/guards to read without re-parsing headers.
 */
export const CORRELATION_ID_REQUEST_KEY = 'correlationId';

/**
 * Functional Express middleware that ensures every request carries an
 * `x-request-id` header:
 *
 * - If the incoming request already has one (load balancer, upstream
 *   service, client), it's preserved verbatim so end-to-end traces stay
 *   connected.
 * - Otherwise a fresh UUID v4 is generated.
 *
 * The ID is then:
 * - Echoed on the response (`x-request-id` header)
 * - Stored on `req.correlationId` for filters / interceptors / guards
 *
 * Registered globally in `main.ts` via `app.use(correlationIdMiddleware)`.
 */
export function correlationIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const incoming = req.headers[CORRELATION_ID_HEADER];
  const id =
    typeof incoming === 'string' && incoming.length > 0
      ? incoming
      : randomUUID();

  // Express normalizes header keys to lowercase; setting via req.headers
  // makes the value available to `req.headers['x-request-id']` downstream.
  req.headers[CORRELATION_ID_HEADER] = id;
  (req as Request & { [CORRELATION_ID_REQUEST_KEY]?: string })[
    CORRELATION_ID_REQUEST_KEY
  ] = id;

  res.setHeader(CORRELATION_ID_HEADER, id);
  next();
}
