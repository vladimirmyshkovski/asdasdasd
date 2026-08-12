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
 * Billing subdomain labels.
 *
 * `BillingResolver` (apps/backend/api-gateway/src/billing/billing.resolver.ts)
 * is a single `@Resolver()` with no explicit parent type, so the GQL
 * `parentType` resolves to `Query` or `Mutation` — not useful for
 * sub-domain bucketing. We derive `domain` from the field name itself
 * (matches billing-service's gRPC service split: wallet, ledger, plan,
 * invoice + api-gateway's escrow + resource semantics).
 *
 * `escrow` is not a gRPC service in billing-service — it lives in
 * `wallet.service.ts` (lockEscrowFunds / releaseEscrowFunds are wallet
 * operations on the api-gateway side). `resource` is the
 * `checkAndConsumeResource` quota-consumption operation (also lives in
 * `wallet.service.ts` upstream). Both are bucketed separately here so
 * dashboards can distinguish them from raw wallet reads.
 *
 * `other` catches anything not matched — defensive, not a placeholder
 * for new code.
 */
type BillingDomain =
  | 'wallet'
  | 'ledger'
  | 'plan'
  | 'invoice'
  | 'escrow'
  | 'resource'
  | 'other';
type Action = 'create' | 'read' | 'update' | 'delete' | 'other';

function domainFromFieldName(fieldName: string): BillingDomain {
  const lower = fieldName.toLowerCase();
  // Order matters: `escrow` must be checked before `wallet` (since
  // lockEscrowFunds/releaseEscrowFunds are wallet methods upstream,
  // but represent a distinct billing surface for observability).
  if (lower.includes('escrow')) return 'escrow';
  if (lower.includes('wallet')) return 'wallet';
  if (lower.includes('ledger')) return 'ledger';
  if (lower.includes('invoice')) return 'invoice';
  if (lower.includes('plan')) return 'plan';
  if (lower.includes('resource')) return 'resource';
  return 'other';
}

function actionFromFieldName(fieldName: string): Action {
  const lower = fieldName.toLowerCase();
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

/**
 * BillingMetricsInterceptor — closes §7 audit gap.
 *
 * Tracks every GraphQL operation on `BillingResolver` with two metrics:
 * - `kvads_billing_operations_total{domain,action,result}` — counter
 * - `kvads_billing_operation_duration_seconds{domain,action,result}` — histogram
 *
 * Mirrors CmsMetricsInterceptor / AuthMetricsInterceptor pattern. The
 * /metrics endpoint (auto-mounted by PrometheusModule in metrics.module.ts)
 * exposes these under the same Prometheus scrape used for kvads_cms_* /
 * kvads_auth_* / kvads_http_*.
 *
 * The nowpayments-webhook HTTP route is NOT covered here — it is
 * tracked by kvads_http_operations_total (HttpMetricsInterceptor).
 * That's intentional: the webhook is an external callback with a
 * different latency profile (NowPayments HTTP, not user-driven GQL).
 */
@Injectable()
export class BillingMetricsInterceptor implements NestInterceptor {
  constructor(
    @InjectMetric('kvads_billing_operations_total')
    private readonly counter: Counter<string>,
    @InjectMetric('kvads_billing_operation_duration_seconds')
    private readonly histogram: Histogram<string>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() < 'graphql') {
      return next.handle();
    }

    const gqlCtx = GqlExecutionContext.create(context);
    const info = gqlCtx.getInfo();
    const fieldName = info?.fieldName ?? 'unknown';

    const domain = domainFromFieldName(fieldName);
    const action = actionFromFieldName(fieldName);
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
    domain: BillingDomain,
    action: Action,
    result: 'success' | 'error',
  ): void {
    const elapsedNs = process.hrtime.bigint() - start;
    const elapsedSec = Number(elapsedNs) / 1e9;
    this.counter.inc({ domain, action, result });
    this.histogram.observe({ domain, action, result }, elapsedSec);
  }
}
