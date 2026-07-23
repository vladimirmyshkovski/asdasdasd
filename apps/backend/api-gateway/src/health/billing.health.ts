import { Injectable } from '@nestjs/common';
import {
  HealthCheckError,
  HealthIndicator,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import { tcpHealthCheck } from './tcp-health.util';

const BILLING_SERVICE_URL = process.env.BILLING_SERVICE_URL;

/**
 * Reports the health of the billing-service gRPC backend by opening a TCP
 * connection to its registered port. billing-service is WIP but the port is
 * registered so probing it gives a real signal. Mirrors cms.health.ts.
 * Skipped when `BILLING_SERVICE_URL` env var is not configured.
 */
@Injectable()
export class BillingHealthIndicator extends HealthIndicator {
  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const check = await tcpHealthCheck(BILLING_SERVICE_URL);
    const result = this.getStatus(key, check.reachable, {
      host: check.host,
      port: check.port,
      timeoutMs: check.timeoutMs,
      skipped: check.skipped,
      reason: check.reason,
    });

    if (!check.reachable) {
      throw new HealthCheckError('billing-service unreachable', result);
    }
    return result;
  }
}
