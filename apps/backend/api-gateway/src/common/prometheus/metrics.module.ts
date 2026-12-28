import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import {
  PrometheusModule,
  makeCounterProvider,
  makeHistogramProvider,
} from '@willsoto/nestjs-prometheus';
import { HttpMetricsInterceptor } from './http-metrics.interceptor';
import { CmsMetricsInterceptor } from './cms-metrics.interceptor';
import { AuthMetricsInterceptor } from './auth-metrics.interceptor';
import { BillingMetricsInterceptor } from './billing-metrics.interceptor';
import { MediaMetricsInterceptor } from './media-metrics.interceptor';
import { TelegramMetricsInterceptor } from './telegram-metrics.interceptor';

/**
 * Prometheus metrics module.
 *
 * Mounts the default `/metrics` endpoint exposing the standard
 * process/runtime metrics (CPU, memory, GC, event loop lag) plus the
 * custom HTTP and gRPC counters/histograms registered below.
 * CMS domain metrics (kvads_cms_*) cover plan/content/publication/order
 * subdomains with action + result labels — closes §7 audit gap.
 * Billing domain metrics (kvads_billing_*) cover wallet/ledger/plan/
 * invoice/escrow/resource subdomains — added for billing-service
 * production-readiness (TASKS/146).
 *
 * All custom metrics are prefixed `kvads_` so they don't collide with
 * the default Node process metrics exposed by `prom-client`.
 *
 * Marked @Global() so the metric providers (kvads_http_requests_total,
 * kvads_http_request_duration_seconds) are injectable into the global
 * HttpMetricsInterceptor (APP_INTERCEPTOR) without re-importing this
 * module in every feature module.
 *
 * APP_INTERCEPTOR is registered HERE (not in AppModule) so NestJS
 * resolves it within this module's scope — the interceptor and the
 * metric providers it injects are all in one place. Registering the
 * interceptor in AppModule triggers a root-scope resolution that
 * cannot see the providers exported from a @Global() module that
 * itself wasn't imported transitively.
 */
@Global()
@Module({
  imports: [
    PrometheusModule.register({
      defaultMetrics: {
        // Process-level: CPU, memory, GC, event-loop lag.
        enabled: true,
      },
      defaultLabels: {
        service: 'api-gateway',
        app: 'kvads',
      },
      // The /metrics endpoint is auto-mounted by PrometheusModule.
      path: '/metrics',
    }),
  ],
  providers: [
    /**
     * Total HTTP requests handled by api-gateway.
     * Labels:
     *   - method: HTTP method (GET/POST/PATCH/DELETE/...)
     *   - path:   Route pattern (e.g. /auth/members/:id) — NOT raw URL
     *   - status: HTTP status class (200/400/401/403/404/500/...)
     */
    makeCounterProvider({
      name: 'kvads_http_requests_total',
      help: 'Total number of HTTP requests processed by api-gateway',
      labelNames: ['method', 'path', 'status'],
    }),
    /**
     * HTTP request duration in seconds. Buckets cover 5ms → 10s — fine
     * for an API gateway (no need for sub-millisecond precision).
     */
    makeHistogramProvider({
      name: 'kvads_http_request_duration_seconds',
      help: 'HTTP request duration in seconds',
      labelNames: ['method', 'path', 'status'],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
    }),
    /**
     * CMS domain operations counter.
     * Labels:
     *   - domain: plan | content | publication | order (CMS subdomains)
     *   - action: create | read | update | delete | other
     *   - result: success | error
     */
    makeCounterProvider({
      name: 'kvads_cms_operations_total',
      help: 'Total number of CMS domain operations',
      labelNames: ['domain', 'action', 'result'],
    }),
    /**
     * CMS domain operation duration in seconds. Buckets cover 5ms → 30s
     * to account for slower order/publication flows (network gRPC hops).
     */
    makeHistogramProvider({
      name: 'kvads_cms_operation_duration_seconds',
      help: 'CMS domain operation duration in seconds',
      labelNames: ['domain', 'action', 'result'],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 30],
    }),
    /**
     * Auth domain operations counter.
     * Labels:
     *   - domain: account | apikey | customrole | invitation | member | organization | team
     *   - action: create | read | update | delete | other
     *   - result: success | error
     */
    makeCounterProvider({
      name: 'kvads_auth_operations_total',
      help: 'Total number of Auth domain operations',
      labelNames: ['domain', 'action', 'result'],
    }),
    /**
     * Auth domain operation duration in seconds. Buckets cover 5ms → 30s
     * to account for slower login flows (password hashing) and
     * checkPermission RPCs to auth-service.
     */
    makeHistogramProvider({
      name: 'kvads_auth_operation_duration_seconds',
      help: 'Auth domain operation duration in seconds',
      labelNames: ['domain', 'action', 'result'],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 30],
    }),
    /**
     * Billing domain operations counter (TASKS/146 §7 closure).
     * Labels:
     *   - domain: wallet | ledger | plan | invoice | escrow | resource | other
     *   - action: create | read | update | delete | other
     *   - result: success | error
     */
    makeCounterProvider({
      name: 'kvads_billing_operations_total',
      help: 'Total number of Billing domain operations',
      labelNames: ['domain', 'action', 'result'],
    }),
    /**
     * Billing domain operation duration in seconds. Buckets cover
     * 5ms → 30s to account for slower invoice creation (NowPayments
     * HTTP roundtrip) and escrow operations.
     */
    makeHistogramProvider({
      name: 'kvads_billing_operation_duration_seconds',
      help: 'Billing domain operation duration in seconds',
      labelNames: ['domain', 'action', 'result'],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 30],
    }),
    HttpMetricsInterceptor,
    {
      provide: APP_INTERCEPTOR,
      useExisting: HttpMetricsInterceptor,
    },
    CmsMetricsInterceptor,
    {
      provide: APP_INTERCEPTOR,
      useExisting: CmsMetricsInterceptor,
    },
    AuthMetricsInterceptor,
    {
      provide: APP_INTERCEPTOR,
      useExisting: AuthMetricsInterceptor,
    },
    BillingMetricsInterceptor,
    {
      provide: APP_INTERCEPTOR,
      useExisting: BillingMetricsInterceptor,
    },
    /**
     * Telegram domain operations counter (T2.7 audit fix).
     * Labels:
     *   - domain: app | auth | legacyauth | channel | bot | post | other
     *   - action: create | read | update | delete | other
     *   - result: success | error
     *
     * `legacyauth` tracked separately (deprecated per T2.5 but still
     * serves traffic — dashboards need residual usage to know when to
     * remove).
     */
    makeCounterProvider({
      name: 'kvads_telegram_operations_total',
      help: 'Total number of Telegram domain operations',
      labelNames: ['domain', 'action', 'result'],
    }),
    /**
     * Telegram domain operation duration in seconds. Buckets cover
     * 5ms → 30s to account for slower sendCode/verifyCode flows
     * (MTProto gRPC hops to telegram-service + Telegram API).
     */
    makeHistogramProvider({
      name: 'kvads_telegram_operation_duration_seconds',
      help: 'Telegram domain operation duration in seconds',
      labelNames: ['domain', 'action', 'result'],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 30],
    }),
    TelegramMetricsInterceptor,
    {
      provide: APP_INTERCEPTOR,
      useExisting: TelegramMetricsInterceptor,
    },
    /**
     * Media domain operations counter (TASKS/105 T3 closure).
     * Labels:
     *   - domain: media
     *   - action: create (presignedPutObject) | read (presignedGetObject)
     *   - result: success | error
     */
    makeCounterProvider({
      name: 'kvads_media_operations_total',
      help: 'Total number of Media domain operations',
      labelNames: ['domain', 'action', 'result'],
    }),
    makeHistogramProvider({
      name: 'kvads_media_operation_duration_seconds',
      help: 'Media domain operation duration in seconds',
      labelNames: ['domain', 'action', 'result'],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
    }),
    MediaMetricsInterceptor,
    {
      provide: APP_INTERCEPTOR,
      useExisting: MediaMetricsInterceptor,
    },
  ],
})
export class MetricsModule {}
