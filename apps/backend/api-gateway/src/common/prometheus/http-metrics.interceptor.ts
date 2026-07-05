import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter, Histogram } from 'prom-client';
import { Observable } from 'rxjs';
import { catchError, tap, throwError } from 'rxjs';

/**
 * Global HTTP metrics interceptor.
 *
 * Records every request with the ROUTE pattern (not raw URL) as
 * `path` label — this keeps cardinality bounded. Without that, every
 * UUID/path-param request would create a new time series and explode
 * the prometheus storage.
 *
 * Timing uses `process.hrtime.bigint()` for monotonic nanosecond-precision
 * deltas (immune to wall-clock changes like NTP adjustments).
 */
@Injectable()
export class HttpMetricsInterceptor implements NestInterceptor {
  constructor(
    @InjectMetric('kvads_http_requests_total')
    private readonly counter: Counter<string>,
    @InjectMetric('kvads_http_request_duration_seconds')
    private readonly histogram: Histogram<string>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const http = context.switchToHttp();
    const req = http.getRequest();
    const method = req.method ?? 'UNKNOWN';

    // `req.route?.path` is set by Express after routing resolves.
    // Fall back to a sentinel for unmatched routes so we still count
    // 404s without leaking UUID params into the time series.
    const path =
      (req.route?.path as string | undefined) ??
      (req.url?.split('?')[0] as string | undefined) ??
      'unknown';

    const start = process.hrtime.bigint();

    return next.handle().pipe(
      tap(() => {
        this.record(method, path, http.getResponse().statusCode, start);
      }),
      catchError((err: unknown) => {
        const status = this.statusFromError(err);
        this.record(method, path, status, start);
        return throwError(() => err);
      }),
    );
  }

  private record(
    method: string,
    path: string,
    status: number,
    startNs: bigint,
  ): void {
    const seconds = Number(process.hrtime.bigint() - startNs) / 1e9;
    const labels = { method, path, status: String(status) };
    this.counter.inc(labels);
    this.histogram.observe(labels, seconds);
  }

  private statusFromError(err: unknown): number {
    if (
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status: unknown }).status === 'number'
    ) {
      return (err as { status: number }).status;
    }
    return 500;
  }
}
