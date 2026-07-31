import { Injectable } from '@nestjs/common';
import {
  HealthCheckError,
  HealthIndicator,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import { tcpHealthCheck } from './tcp-health.util';

const REDIS_URL = process.env.REDIS_URL;

/**
 * Reports the reachability of the Redis backend used by cms-service
 * queues (`publications:dlq`, scheduled jobs). api-gateway itself does
 * not connect to Redis directly, but cms availability depends on it —
 * a Redis outage surfaces here so the L7 load balancer can route around
 * the cms routes until Redis recovers.
 *
 * Skipped when `REDIS_URL` env var is not configured (test infra and
 * local dev without Redis return "skipped" instead of false-failing,
 * matching the convention used by the per-service gRPC indicators).
 *
 * Format: `host:port` (same parser as the gRPC service URLs).
 */
@Injectable()
export class RedisHealthIndicator extends HealthIndicator {
  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const check = await tcpHealthCheck(REDIS_URL);
    const result = this.getStatus(key, check.reachable, {
      host: check.host,
      port: check.port,
      timeoutMs: check.timeoutMs,
      skipped: check.skipped,
      reason: check.reason,
    });

    if (!check.reachable) {
      throw new HealthCheckError('redis unreachable', result);
    }
    return result;
  }
}
