import { Injectable } from '@nestjs/common';
import {
  HealthCheckError,
  HealthIndicator,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import { tcpHealthCheck } from './tcp-health.util';

const CMS_SERVICE_URL = process.env.CMS_SERVICE_URL;

/**
 * Reports the health of the cms-service gRPC backend by opening a TCP
 * connection to its registered port. CMS is a pure gRPC service (no
 * HTTP debug endpoint), so a successful TCP handshake is the strongest
 * cheap signal we can get from the api-gateway tier.
 *
 * The full URL is taken from `CMS_SERVICE_URL` env (matches the same
 * fallback as `client.options.ts`). If unset, the indicator is skipped
 * (returns up with `skipped: true`) so test infra / local dev without
 * env vars don't false-fail. Failures surface as 503 so the standard
 * `/health` endpoint rolls into L7 load-balancer routing.
 */
@Injectable()
export class CmsHealthIndicator extends HealthIndicator {
  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const check = await tcpHealthCheck(CMS_SERVICE_URL);
    const result = this.getStatus(key, check.reachable, {
      host: check.host,
      port: check.port,
      timeoutMs: check.timeoutMs,
      skipped: check.skipped,
      reason: check.reason,
    });

    if (!check.reachable) {
      throw new HealthCheckError('cms-service unreachable', result);
    }
    return result;
  }
}
