import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

/**
 * Leader election for the auto-import watcher.
 *
 * Only one replica of telegram-service may watch the telegram channels: two
 * watchers would connect the same MTProto session twice and would import the
 * same messages twice. The lock is a redis key with a TTL that is refreshed
 * by a heartbeat — if the leader dies, the lock expires and another replica
 * takes over.
 */
@Injectable()
export class AutoImportLeaderProvider implements OnModuleDestroy {
  private readonly logger = new Logger(AutoImportLeaderProvider.name);
  private readonly redis: Redis;
  private token: string | undefined;
  private key: string | undefined;

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST ?? 'localhost',
      port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
      password: process.env.REDIS_PASSWORD || undefined,
      maxRetriesPerRequest: null,
      lazyConnect: false,
    });
    this.redis.on('error', (error) => {
      this.logger.error(`Redis error: ${error.message}`);
    });
  }

  /**
   * Tries to become the leader. Returns false when another replica owns the
   * lock.
   */
  async acquire(key: string, ttlSeconds: number): Promise<boolean> {
    const token = `${process.pid}-${Date.now()}-${Math.random().toString(36)}`;
    const result = await this.redis.set(key, token, 'EX', ttlSeconds, 'NX');
    if (result !== 'OK') {
      return false;
    }
    this.token = token;
    this.key = key;
    return true;
  }

  /**
   * Extends the lock. Only the owner of the lock can extend it, so a replica
   * that lost the lock does not take it over silently.
   */
  async refresh(key: string, ttlSeconds: number): Promise<boolean> {
    if (!this.token) return false;
    const current = await this.redis.get(key);
    if (current !== this.token) {
      this.token = undefined;
      this.key = undefined;
      return false;
    }
    await this.redis.expire(key, ttlSeconds);
    return true;
  }

  /**
   * Releases the lock if this replica owns it.
   */
  async release(key: string): Promise<void> {
    if (!this.token) return;
    try {
      const current = await this.redis.get(key);
      if (current === this.token) {
        await this.redis.del(key);
      }
    } finally {
      this.token = undefined;
      this.key = undefined;
    }
  }

  isLeader(): boolean {
    return this.token !== undefined && this.key !== undefined;
  }

  async onModuleDestroy(): Promise<void> {
    if (this.key) {
      await this.release(this.key);
    }
    await this.redis.quit();
  }
}
