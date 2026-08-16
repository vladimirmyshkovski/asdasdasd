import { Inject, Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';
import { ProxySlot } from '../dto/proxy-slot.dto';
import {
  ProxySlotRedisShape,
  REDIS_KEYS,
} from './proxy-slot.dto';

/**
 * Redis-backed slot storage. TTL-based cleanup (Redis EX command).
 *
 * Keys:
 *  - proxy:slot:{slotId} → JSON of ProxySlotRedisShape, EX {ttl}s
 *  - proxy:org:{organizationId}:slots → SET of slotIds, EX {ttl}s
 */
@Injectable()
export class ProxySlotStorage {
  constructor(@Inject('REDIS_CLIENT') private readonly redis: Redis) {}

  async saveSlot(slot: ProxySlot, ttlSeconds: number): Promise<void> {
    const shape: ProxySlotRedisShape = {
      id: slot.id,
      organizationId: slot.organizationId,
      providerName: slot.providerName,
      host: slot.host,
      port: slot.port,
      username: slot.username,
      password: slot.password,
      proxySubType: slot.proxySubType,
      countryCode: slot.countryCode,
      stickySessionId: slot.stickySessionId,
      allocatedAt: slot.allocatedAt.toISOString(),
      expiresAt: slot.expiresAt.toISOString(),
      trafficUsedBytes: 0,
    };
    const json = JSON.stringify(shape);
    await this.redis
      .multi()
      .set(REDIS_KEYS.slot(slot.id), json, 'EX', ttlSeconds)
      .sadd(REDIS_KEYS.orgIndex(slot.organizationId), slot.id)
      .expire(REDIS_KEYS.orgIndex(slot.organizationId), ttlSeconds)
      .exec();
  }

  async getSlot(slotId: string): Promise<ProxySlot | null> {
    const raw = await this.redis.get(REDIS_KEYS.slot(slotId));
    if (!raw) return null;
    return this.fromShape(JSON.parse(raw) as ProxySlotRedisShape);
  }

  async deleteSlot(
    slotId: string,
    organizationId: string,
  ): Promise<void> {
    await this.redis
      .multi()
      .del(REDIS_KEYS.slot(slotId))
      .srem(REDIS_KEYS.orgIndex(organizationId), slotId)
      .exec();
  }

  async listSlotsByOrganization(
    organizationId: string,
  ): Promise<ProxySlot[]> {
    const ids = await this.redis.smembers(
      REDIS_KEYS.orgIndex(organizationId),
    );
    if (ids.length === 0) return [];
    const slots: ProxySlot[] = [];
    for (const id of ids) {
      const s = await this.getSlot(id);
      if (s) slots.push(s);
    }
    return slots;
  }

  private fromShape(s: ProxySlotRedisShape): ProxySlot {
    return {
      id: s.id,
      organizationId: s.organizationId,
      providerName: s.providerName,
      host: s.host,
      port: s.port,
      username: s.username,
      password: s.password,
      proxySubType: s.proxySubType,
      countryCode: s.countryCode,
      stickySessionId: s.stickySessionId,
      allocatedAt: new Date(s.allocatedAt),
      expiresAt: new Date(s.expiresAt),
    };
  }
}
