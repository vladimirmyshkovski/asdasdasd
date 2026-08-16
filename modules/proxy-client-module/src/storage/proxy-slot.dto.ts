/**
 * Storage-shape DTO for ProxySlot in Redis. Same fields as ProxySlot
 * but no class-validator decorators (Redis JSON values are plain).
 */
import { ProxySubType } from '../dto/proxy-sub-type.enum';
import { ProxyProviderName } from '../providers/proxy-provider.enum';

export interface ProxySlotRedisShape {
  id: string;
  organizationId: string;
  providerName: ProxyProviderName;
  host: string;
  port: number;
  username: string;
  password: string;
  proxySubType: ProxySubType;
  countryCode: string;
  stickySessionId: string;
  allocatedAt: string; // ISO date
  expiresAt: string;   // ISO date
  trafficUsedBytes: number;
}

/** Redis key constants. Single source of truth, used by storage + tests. */
export const REDIS_KEYS = {
  slot: (slotId: string) => `proxy:slot:${slotId}`,
  orgIndex: (organizationId: string) =>
    `proxy:org:${organizationId}:slots`,
} as const;
