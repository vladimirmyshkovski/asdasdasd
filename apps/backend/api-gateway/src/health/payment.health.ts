import { Injectable } from '@nestjs/common';
import {
  HealthCheckError,
  HealthIndicator,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import { tcpHealthCheck } from './tcp-health.util';

const PAYMENT_SERVICE_URL = process.env.PAYMENT_SERVICE_URL;

/**
 * Reports the health of the payment-service gRPC backend by opening a TCP
 * connection to its registered port. payment-service is WIP but the port is
 * registered so probing it gives a real signal. Mirrors cms.health.ts.
 * Skipped when `PAYMENT_SERVICE_URL` env var is not configured.
 */
@Injectable()
export class PaymentHealthIndicator extends HealthIndicator {
  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const check = await tcpHealthCheck(PAYMENT_SERVICE_URL);
    const result = this.getStatus(key, check.reachable, {
      host: check.host,
      port: check.port,
      timeoutMs: check.timeoutMs,
      skipped: check.skipped,
      reason: check.reason,
    });

    if (!check.reachable) {
      throw new HealthCheckError('payment-service unreachable', result);
    }
    return result;
  }
}
