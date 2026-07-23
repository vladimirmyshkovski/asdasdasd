import { Injectable } from '@nestjs/common';
import {
  HealthCheckError,
  HealthIndicator,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import { tcpHealthCheck } from './tcp-health.util';

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL;

/**
 * Reports the health of the auth-service gRPC backend by opening a TCP
 * connection to its registered port. Mirrors the cms.health.ts pattern.
 *
 * Skipped when `AUTH_SERVICE_URL` env var is not configured (test infra
 * and local dev without env vars return "skipped" instead of false-failing).
 */
@Injectable()
export class AuthHealthIndicator extends HealthIndicator {
  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const check = await tcpHealthCheck(AUTH_SERVICE_URL);
    const result = this.getStatus(key, check.reachable, {
      host: check.host,
      port: check.port,
      timeoutMs: check.timeoutMs,
      skipped: check.skipped,
      reason: check.reason,
    });

    if (!check.reachable) {
      throw new HealthCheckError('auth-service unreachable', result);
    }
    return result;
  }
}
