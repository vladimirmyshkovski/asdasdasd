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

/**
 * Telegram subdomain labels.
 *
 * Telegram has 4 REST controllers + 2 GQL resolvers (per #103 audit):
 *   - TelegramAppController (REST, `telegram/app/`)
 *   - TelegramAppResolver   (GQL,   `telegram/app/`)
 *   - TelegramAuthController (REST, `telegram/auth/`)
 *   - TelegramLegacyAuthController (REST, `telegram/auth/legacy/`)
 *   - TelegramChannelResolver (GQL, `telegram/channel/`)
 *
 * For REST: domain is derived from controller class name.
 * For GQL:   domain is derived from the GraphQL `parentType` name.
 *
 * `legacyauth` is bucketed separately (it's deprecated per T2.5 but
 * still serves traffic — dashboards need to track its residual usage
 * to know when to remove it).
 *
 * `other` catches anything not matched — defensive, not a placeholder
 * for new code.
 */
type TelegramDomain =
  | 'app'
  | 'auth'
  | 'legacyauth'
  | 'channel'
  | 'bot'
  | 'post'
  | 'other';
type Action = 'create' | 'read' | 'update' | 'delete' | 'other';

function domainFromClassName(className: string): TelegramDomain {
  if (/LegacyAuth/i.test(className)) return 'legacyauth';
  if (/Auth/i.test(className)) return 'auth';
  if (/Channel/i.test(className)) return 'channel';
  if (/App/i.test(className)) return 'app';
  if (/Bot/i.test(className)) return 'bot';
  if (/Post/i.test(className)) return 'post';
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
export class TelegramMetricsInterceptor implements NestInterceptor {
  constructor(
    @InjectMetric('kvads_telegram_operations_total')
    private readonly counter: Counter<string>,
    @InjectMetric('kvads_telegram_operation_duration_seconds')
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

  private extractDomain(context: ExecutionContext): TelegramDomain {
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
    domain: TelegramDomain,
    action: Action,
    result: 'success' | 'error',
  ): void {
    const elapsedNs = process.hrtime.bigint() - start;
    const elapsedSec = Number(elapsedNs) / 1e9;
    this.counter.inc({ domain, action, result });
    this.histogram.observe({ domain, action, result }, elapsedSec);
  }
}
