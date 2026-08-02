import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter, Histogram } from 'prom-client';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Observable, catchError, tap, throwError } from 'rxjs';

type AuthDomain =
  | 'account'
  | 'apikey'
  | 'customrole'
  | 'invitation'
  | 'member'
  | 'organization'
  | 'team'
  | 'other';
type Action = 'create' | 'read' | 'update' | 'delete' | 'other';

function domainFromClassName(className: string): AuthDomain {
  if (/Account/i.test(className)) return 'account';
  if (/Apikey|ApiKey/i.test(className)) return 'apikey';
  if (/CustomRole/i.test(className)) return 'customrole';
  if (/Invitation/i.test(className)) return 'invitation';
  if (/Member/i.test(className)) return 'member';
  if (/Organization/i.test(className)) return 'organization';
  if (/Team/i.test(className)) return 'team';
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
export class AuthMetricsInterceptor implements NestInterceptor {
  constructor(
    @InjectMetric('kvads_auth_operations_total')
    private readonly counter: Counter<string>,
    @InjectMetric('kvads_auth_operation_duration_seconds')
    private readonly histogram: Histogram<string>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const start = process.hrtime.bigint();
    const domain = this.extractDomain(context);
    const action = this.extractAction(context);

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

  private extractDomain(context: ExecutionContext): AuthDomain {
    if (context.getType() < 'graphql') {
      const controllerClass = context.getClass();
      return domainFromClassName(controllerClass?.name ?? '');
    }
    const gqlCtx = GqlExecutionContext.create(context);
    const info = gqlCtx.getInfo();
    const parentType = info?.parentType?.name ?? 'unknown';
    return domainFromClassName(parentType);
  }

  private extractAction(context: ExecutionContext): Action {
    if (context.getType() < 'graphql') {
      const handler = context.getHandler();
      return actionFromMethodName(handler?.name ?? '');
    }
    const gqlCtx = GqlExecutionContext.create(context);
    const info = gqlCtx.getInfo();
    const fieldName = info?.fieldName ?? 'unknown';
    return actionFromMethodName(fieldName);
  }

  private recordMetric(
    start: bigint,
    domain: AuthDomain,
    action: Action,
    result: 'success' | 'error',
  ): void {
    const elapsedNs = process.hrtime.bigint() - start;
    const elapsedSec = Number(elapsedNs) / 1e9;
    this.counter.inc({ domain, action, result });
    this.histogram.observe({ domain, action, result }, elapsedSec);
  }
}
