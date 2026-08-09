import { Injectable, Logger } from '@nestjs/common';
import { IdempotencyDatabaseProvider } from './providers/db.provider';

const TTL_MS = 24 * 60 * 60 * 1000;

/**
 * IdempotencyService — caches gRPC responses keyed by (organizationId,
 * idempotencyKey) so that retried requests with the same key return the
 * original response instead of double-charging. T1-4 audit fix.
 *
 * Usage:
 *   if (idempotencyKey) {
 *     const cached = await this.idempotency.getCachedResponse(organizationId, idempotencyKey);
 *     if (cached) return JSON.parse(cached);
 *   }
 *   const result = await this.processInner(...);
 *   if (idempotencyKey) {
 *     await this.idempotency.storeResponse(organizationId, idempotencyKey, JSON.stringify(result));
 *   }
 *   return result;
 *
 * TTL is 24h. Expired keys are filtered at lookup time via the EdgeQL
 * `expiresAt > std::datetime_current()` predicate.
 */
@Injectable()
export class IdempotencyService {
  private readonly logger = new Logger(IdempotencyService.name);

  constructor(private readonly db: IdempotencyDatabaseProvider) {}

  async getCachedResponse(
    organizationId: string,
    key: string,
  ): Promise<string | null> {
    try {
      const record = await this.db.findActiveKey(organizationId, key);
      return record?.responseJson ?? null;
    } catch (error) {
      this.logger.warn(`Idempotency lookup failed: ${error}`);
      return null;
    }
  }

  async storeResponse(
    organizationId: string,
    key: string,
    response: unknown,
  ): Promise<void> {
    try {
      await this.db.storeKey({
        organizationId,
        key,
        responseJson: JSON.stringify(response),
        expiresAt: new Date(Date.now() + TTL_MS),
      });
    } catch (error) {
      this.logger.warn(
        `Idempotency store failed (key=${key}, org=${organizationId}): ${error}`,
      );
    }
  }
}
