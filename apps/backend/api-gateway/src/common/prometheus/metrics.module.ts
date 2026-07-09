import { Global, Module } from '@nestjs/common';
import {
  PrometheusModule,
  makeCounterProvider,
  makeHistogramProvider,
} from '@willsoto/nestjs-prometheus';

/**
 * Prometheus metrics module.
 *
 * Mounts the default `/metrics` endpoint exposing the standard
 * process/runtime metrics (CPU, memory, GC, event loop lag) plus the
 * custom HTTP and gRPC counters/histograms registered below.
 *
 * All custom metrics are prefixed `kvads_` so they don't collide with
 * the default Node process metrics exposed by `prom-client`.
 *
 * Marked @Global() so the metric providers (kvads_http_requests_total,
 * kvads_http_request_duration_seconds) are injectable into the global
 * HttpMetricsInterceptor (APP_INTERCEPTOR) without re-importing this
 * module in every feature module.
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
  ],
})
export class MetricsModule {}
