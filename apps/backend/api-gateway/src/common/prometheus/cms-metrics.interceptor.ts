import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter, Histogram } from 'prom-client';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Observable } from 'rxjs';
import { catchError, tap, throwError } from 'rxjs';

type Domain = 'plan' | 'content' | 'publication' | 'order' | 'other';
type Action = 'create' | 'read' | 'update' | 'delete' | 'other';

function domainFromClassName(className: string): Domain {
  if (/Plan/i.test(className)) return 'plan';
  if (/Content/i.test(className)) return 'content';
  if (/Publication/i.test(className)) return 'publication';
  if (/Order/i.test(className)) return 'order';
  return 'other';
}

function actionFromMethodName(methodName: string): Action {
  const lower = methodName.toLowerCase();
  if (lower.startsWith('create') || lower.startsWith('add')) return 'create';
  if (
    lower.startsWith('update') ||
    lower.startsWith('edit') ||
    lower.startsWith('set')
  )
    return 'update';
  if (
    lower.startsWith('delete') ||
    lower.startsWith('remove') ||
    lower.startsWith('archive')
  )
    return 'delete';
  if (
    lower.startsWith('get') ||
    lower.startsWith('find') ||
    lower.startsWith('list') ||
    lower.startsWith('search') ||
    lower.startsWith('load')
  )
    return 'read';
  return 'other';
}

@Injectable()
export class CmsMetricsInterceptor implements NestInterceptor {
  constructor(
    @InjectMetric('kvads_cms_operations_total')
    private readonly counter: Counter<string>,
    @InjectMetric('kvads_cms_operation_duration_seconds')
    private readonly histogram: Histogram<string>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() < 'graphql') {
      return next.handle();
    }

    const gqlCtx = GqlExecutionContext.create(context);
    const info = gqlCtx.getInfo();
    const parentType = info?.parentType?.name ?? 'unknown';
    const fieldName = info?.fieldName ?? 'unknown';

    const domain = domainFromClassName(parentType);
    const action = actionFromMethodName(fieldName);
    const start = process.hrtime.bigint();

    return next.handle().pipe(
      tap(() => {
        this.recordMetric(start, domain, action, 'success');
      }),
      catchError((err) => {
        this.recordMetric(start, domain, action, 'error');
        return throwError(() => err);
      }),
    );
  }

  private recordMetric(
    start: bigint,
    domain: Domain,
    action: Action,
    result: 'success' | 'error',
  ): void {
    const elapsedNs = process.hrtime.bigint() - start;
    const elapsedSec = Number(elapsedNs) / 1e9;
    this.counter.inc({ domain, action, result });
    this.histogram.observe({ domain, action, result }, elapsedSec);
  }
}
