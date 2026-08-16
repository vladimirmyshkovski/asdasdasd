import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { nanoid } from 'nanoid';
import { ProxyClientService as ProxyClientServiceContract } from './proxy-client.service.contract';
import { AllocateProxyInput } from './dto/allocate-proxy.dto';
import { ProxySlot } from './dto/proxy-slot.dto';
import { TrafficStats } from './dto/traffic-stats.dto';
import { ProxySubType } from './dto/proxy-sub-type.enum';
import { ProxyProviderRegistry } from './providers/proxy-provider.registry';
import { ProxySlotStorage } from './storage/proxy-slot.storage';
import { ProxyNotFoundError } from './errors/proxy-not-found.error';
import { ConfigurationError } from './errors/configuration-error';

/**
 * Public facade. Consumer (telegram-service) uses only these methods.
 *
 * NEVER add provider-specific code here. Provider selection, error mapping,
 * and HTTP calls all happen through the Strategy Pattern.
 */
@Injectable()
export class ProxyClientService implements ProxyClientServiceContract {
  private readonly logger = new Logger(ProxyClientService.name);
  private static readonly DEFAULT_STICKY_MIN = 30;
  private static readonly DEFAULT_SUB_TYPE = ProxySubType.Residential;

  constructor(
    private readonly registry: ProxyProviderRegistry,
    private readonly storage: ProxySlotStorage,
    private readonly config: ConfigService,
  ) {}

  async allocateProxy(input: AllocateProxyInput): Promise<ProxySlot> {
    const provider = this.registry.getRecommendedProvider(
      input.proxySubType,
      input.preferredProvider,
    );

    const stickyMinutes =
      input.stickyDurationMinutes ??
      this.config.get<number>(
        'proxyClient.defaultStickyDurationMinutes',
        ProxyClientService.DEFAULT_STICKY_MIN,
      );

    const creds = await provider.allocateSlot({
      organizationId: input.organizationId,
      countryCode: input.countryCode,
      proxySubType: input.proxySubType,
      stickyDurationMinutes: stickyMinutes,
    });

    const now = new Date();
    const slot: ProxySlot = {
      id: `slot_${nanoid(12)}`,
      organizationId: input.organizationId,
      providerName: provider.name,
      host: creds.host,
      port: creds.port,
      username: creds.username,
      password: creds.password,
      proxySubType: creds.proxySubType,
      countryCode: creds.countryCode,
      stickySessionId: creds.stickySessionId,
      allocatedAt: now,
      expiresAt: creds.expiresAt,
    };

    await this.storage.saveSlot(slot, stickyMinutes * 60);
    return slot;
  }

  async releaseProxy(slotId: string): Promise<void> {
    const slot = await this.storage.getSlot(slotId);
    if (!slot) {
      throw new ProxyNotFoundError(slotId);
    }
    const provider = this.registry.getProvider(slot.providerName);
    // Best-effort release; if provider rejects, the Redis TTL still cleans up.
    await provider.releaseSlot({
      stickySessionId: slot.stickySessionId,
    });
    await this.storage.deleteSlot(slot.id, slot.organizationId);
  }

  async rotateProxy(slotId: string): Promise<ProxySlot> {
    const oldSlot = await this.storage.getSlot(slotId);
    if (!oldSlot) {
      throw new ProxyNotFoundError(slotId);
    }
    const provider = this.registry.getProvider(oldSlot.providerName);

    const creds = await provider.rotateIp(
      { stickySessionId: oldSlot.stickySessionId },
      {
        organizationId: oldSlot.organizationId,
        countryCode: oldSlot.countryCode,
        proxySubType: oldSlot.proxySubType,
        stickyDurationMinutes: Math.max(
          5,
          Math.ceil(
            (oldSlot.expiresAt.getTime() - Date.now()) / 60_000,
          ),
        ),
      },
    );

    // Release the OLD provider session, save the new one.
    await provider.releaseSlot({
      stickySessionId: oldSlot.stickySessionId,
    });
    await this.storage.deleteSlot(oldSlot.id, oldSlot.organizationId);

    const now = new Date();
    const newSlot: ProxySlot = {
      id: `slot_${nanoid(12)}`,
      organizationId: oldSlot.organizationId,
      providerName: provider.name,
      host: creds.host,
      port: creds.port,
      username: creds.username,
      password: creds.password,
      proxySubType: creds.proxySubType,
      countryCode: creds.countryCode,
      stickySessionId: creds.stickySessionId,
      allocatedAt: now,
      expiresAt: creds.expiresAt,
    };
    const stickySec = Math.max(
      300,
      Math.ceil((creds.expiresAt.getTime() - now.getTime()) / 1000),
    );
    await this.storage.saveSlot(newSlot, stickySec);
    return newSlot;
  }

  async getProxySlot(slotId: string): Promise<ProxySlot | null> {
    return this.storage.getSlot(slotId);
  }

  async getTrafficStats(slotId: string): Promise<TrafficStats> {
    const slot = await this.storage.getSlot(slotId);
    if (!slot) {
      throw new ProxyNotFoundError(slotId);
    }
    const provider = this.registry.getProvider(slot.providerName);
    const raw = await provider.getTrafficStats({
      stickySessionId: slot.stickySessionId,
    });
    return {
      slotId,
      bytesSent: raw.bytesSent,
      bytesReceived: raw.bytesReceived,
      estimatedCostUsd: 0, // Filled in by billing-service integration (Phase 2)
    };
  }
}
