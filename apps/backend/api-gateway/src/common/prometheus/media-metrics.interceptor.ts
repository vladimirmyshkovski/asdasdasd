import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter, Histogram } from 'prom-client';
import { Observable, catchError, tap, throwError } from 'rxjs';

type MediaAction = 'create' | 'read';

const FIELD_ACTIONS: Record<string, MediaAction> = {
  presignedPutObject: 'create',
  presignedGetObject: 'read',
};

/**
 * Counts media presign operations for the two GQL fields only; every other
 * GraphQL request passes through without a media metric.
 */
@Injectable()
export class MediaMetricsInterceptor implements NestInterceptor {
  constructor(
    @InjectMetric('kvads_media_operations_total')
    private readonly counter: Counter<string>,
    @InjectMetric('kvads_media_operation_duration_seconds')
    private readonly histogram: Histogram<string>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType<string>() !== 'graphql') {
      return next.handle();
    }
    const info = GqlExecutionContext.create(context).getInfo();
    const action = FIELD_ACTIONS[info?.fieldName ?? ''];
    if (!action) {
      return next.handle();
    }
    const start = process.hrtime.bigint();
    return next.handle().pipe(
      tap(() => this.record(start, action, 'success')),
      catchError((error) => {
        this.record(start, action, 'error');
        return throwError(() => error);
      }),
    );
  }

  private record(
    start: bigint,
    action: MediaAction,
    result: 'success' | 'error',
  ): void {
    const elapsedNs = process.hrtime.bigint() - start;
    const elapsedSec = Number(elapsedNs) / 1e9;
    this.counter.inc({ domain: 'media', action, result });
    this.histogram.observe({ domain: 'media', action, result }, elapsedSec);
  }
}
