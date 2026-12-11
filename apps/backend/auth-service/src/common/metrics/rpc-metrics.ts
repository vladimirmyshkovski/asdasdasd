import { createServer } from 'node:http';
import { Counter, register } from 'prom-client';

/**
 * gRPC calls answered by auth-service, by controller method and outcome.
 * The gateway records the same calls from outside (`kvads_auth_*`); this one
 * is the service-side view, where an unhandled `INTERNAL` and a
 * `PERMISSION_DENIED` from the context interceptor are visible even if the
 * gateway never reports them.
 */
export const rpcCounter = new Counter({
  name: 'kvads_auth_service_rpc_total',
  help: 'auth-service gRPC calls by handler and result',
  labelNames: ['method', 'result'] as const,
});

register.setDefaultLabels({ service: 'auth-service', app: 'kvads' });

/**
 * Metrics are opt-in: without `AUTH_METRICS_PORT` no listener starts, so a
 * plain `start:dev` is unchanged. An invalid port fails the boot like the
 * gRPC port does.
 */
export function resolveMetricsPort(): number | null {
  const raw = process.env.AUTH_METRICS_PORT;
  if (!raw) {
    return null;
  }
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid AUTH_METRICS_PORT: ${raw}`);
  }
  return port;
}

/** Serve the Prometheus registry on `/metrics`; internal port, no auth. */
export function startMetricsServer(port: number): void {
  createServer((req, res) => {
    if (req.url !== '/metrics') {
      res.writeHead(404).end();
      return;
    }
    register.metrics().then(
      (body) => {
        res.setHeader('content-type', register.contentType);
        res.writeHead(200);
        res.end(body);
      },
      (error: unknown) => {
        res.writeHead(500).end(String(error));
      },
    );
  }).listen(port, () => {
    console.log(`auth-service metrics on :${port}/metrics`);
  });
}
