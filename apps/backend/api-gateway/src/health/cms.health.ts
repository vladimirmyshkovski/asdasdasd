import { Injectable } from '@nestjs/common';
import {
  HealthCheckError,
  HealthIndicator,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import { createConnection } from 'net';

const CMS_SERVICE_URL = process.env.CMS_SERVICE_URL || 'localhost:4002';
const CONNECT_TIMEOUT_MS = 2000;

/**
 * Reports the health of the cms-service gRPC backend by opening a TCP
 * connection to its registered port. CMS is a pure gRPC service (no
 * HTTP debug endpoint), so a successful TCP handshake is the strongest
 * cheap signal we can get from the api-gateway tier.
 *
 * The full URL is taken from \`CMS_SERVICE_URL\` env (matches the same
 * fallback as \`client.options.ts\`). Failures are surfaced as 503 so the
 * standard \`/health\` endpoint rolls into L7 load-balancer routing.
 */
@Injectable()
export class CmsHealthIndicator extends HealthIndicator {
  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const { host, port } = parseUrl(CMS_SERVICE_URL);
    const reachable = await tryConnect(host, port, CONNECT_TIMEOUT_MS);

    const result = this.getStatus(key, reachable, {
      host,
      port,
      timeoutMs: CONNECT_TIMEOUT_MS,
    });

    if (!reachable) {
      throw new HealthCheckError('cms-service unreachable', result);
    }
    return result;
  }
}

function parseUrl(url: string): { host: string; port: number } {
  const [host, portRaw] = url.split(':');
  const port = Number.parseInt(portRaw ?? '4002', 10);
  return { host: host || 'localhost', port };
}

function tryConnect(
  host: string,
  port: number,
  timeoutMs: number,
): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = createConnection({ host, port });
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
    socket.once('timeout', () => finish(false));
  });
}
