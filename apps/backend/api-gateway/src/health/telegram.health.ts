import { Injectable } from '@nestjs/common';
import {
  HealthCheckError,
  HealthIndicator,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import { tcpHealthCheck } from './tcp-health.util';

const TELEGRAM_SERVICE_URL = process.env.TELEGRAM_SERVICE_URL;

/**
 * Reports the health of the telegram-service gRPC backend by opening a TCP
 * connection to its registered port. Mirrors the cms.health.ts pattern.
 * Skipped when `TELEGRAM_SERVICE_URL` env var is not configured.
 */
@Injectable()
export class TelegramHealthIndicator extends HealthIndicator {
  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const check = await tcpHealthCheck(TELEGRAM_SERVICE_URL);
    const result = this.getStatus(key, check.reachable, {
      host: check.host,
      port: check.port,
      timeoutMs: check.timeoutMs,
      skipped: check.skipped,
      reason: check.reason,
    });

    if (!check.reachable) {
      throw new HealthCheckError('telegram-service unreachable', result);
    }
    return result;
  }
}
