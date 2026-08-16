import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ProxyClientService } from './proxy-client.service';
import { ProxySlotStorage } from './storage/proxy-slot.storage';
import { ProxyProviderRegistry } from './providers/proxy-provider.registry';
import { ProxySlot } from './dto/proxy-slot.dto';
import { ProxySubType } from './dto/proxy-sub-type.enum';
import { ProxyProviderName } from './providers/proxy-provider.enum';
import {
  AllocateSlotInput,
  ProxyProvider,
  ProxySlotCredentials,
  ProviderSessionRef,
  ProviderTrafficStatsRaw,
} from './providers/proxy-provider.interface';
import {
  ProxyErrorCode,
} from './errors/proxy.errors';

function fakeProvider(
  name: ProxyProviderName,
  supportedSubTypes: ProxySubType[],
): ProxyProvider {
  const slot: ProxySlotCredentials = {
    host: `${name.toLowerCase()}.example.com`,
    port: 1080,
    username: 'user',
    password: 'pass',
    stickySessionId: `sess-${name.toLowerCase()}`,
    countryCode: 'US',
    proxySubType: supportedSubTypes[0],
    expiresAt: new Date(Date.now() + 30 * 60_000),
  };
  return {
    name,
    supportedSubTypes,
    allocateSlot: jest.fn(async (_input: AllocateSlotInput) => slot),
    releaseSlot: jest.fn(async (_s: ProviderSessionRef) => undefined),
    rotateIp: jest.fn(
      async (_s: ProviderSessionRef, _input: AllocateSlotInput) => ({
        ...slot,
        stickySessionId: `sess-${name.toLowerCase()}-rotated`,
      }),
    ),
    getTrafficStats: jest.fn(
      async (_s: ProviderSessionRef): Promise<ProviderTrafficStatsRaw> => ({
        bytesSent: 1024,
        bytesReceived: 2048,
      }),
    ),
  };
}

const ASOCKS = fakeProvider(ProxyProviderName.ASocks, [
  ProxySubType.Residential,
  ProxySubType.Mobile,
]);
const IPROYAL = fakeProvider(ProxyProviderName.IPRoyal, [
  ProxySubType.Residential,
  ProxySubType.ISP,
]);

function makeStorage(seed?: ProxySlot) {
  let stored: ProxySlot | null = seed ?? null;
  return {
    saveSlot: jest.fn(async (slot: ProxySlot) => {
      stored = slot;
    }),
    getSlot: jest.fn(async (id: string) => {
      if (stored && stored.id === id) return stored;
      return null;
    }),
    deleteSlot: jest.fn(async () => {
      stored = null;
    }),
    listSlotsByOrganization: jest.fn(async () =>
      stored ? [stored] : [],
    ),
  } as unknown as ProxySlotStorage;
}

const configMock = new ConfigService({
  proxyClient: { defaultStickyDurationMinutes: 30, defaultProxySubType: 'Residential' },
} as any);

describe('ProxyClientService', () => {
  it('allocateProxy picks provider via registry and saves to storage', async () => {
    const storage = makeStorage();
    const registry = new ProxyProviderRegistry([ASOCKS, IPROYAL]);
    const service = new ProxyClientService(registry, storage, configMock);

    const slot = await service.allocateProxy({
      organizationId: 'org-1',
      countryCode: 'US',
      proxySubType: ProxySubType.Residential,
    });

    expect(slot.id).toMatch(/^slot_/);
    // Residential priority IPRoyal first → IPRoyal should be chosen
    expect(slot.providerName).toBe(ProxyProviderName.IPRoyal);
    expect((storage.saveSlot as jest.Mock)).toHaveBeenCalled();
  });

  it('allocateProxy prefers explicit preferredProvider when given', async () => {
    const storage = makeStorage();
    const registry = new ProxyProviderRegistry([ASOCKS, IPROYAL]);
    const service = new ProxyClientService(registry, storage, configMock);

    const slot = await service.allocateProxy({
      organizationId: 'org-1',
      countryCode: 'US',
      proxySubType: ProxySubType.Residential,
      preferredProvider: ProxyProviderName.ASocks,
    });

    expect(slot.providerName).toBe(ProxyProviderName.ASocks);
  });

  it('releaseProxy calls provider.releaseSlot and storage.deleteSlot', async () => {
    const now = new Date();
    const existing: ProxySlot = {
      id: 'slot_existing',
      organizationId: 'org-1',
      providerName: ProxyProviderName.ASocks,
      host: 'h',
      port: 1,
      username: 'u',
      password: 'p',
      proxySubType: ProxySubType.Mobile,
      countryCode: 'US',
      stickySessionId: 'sess_old',
      allocatedAt: now,
      expiresAt: new Date(now.getTime() + 30 * 60_000),
    };
    const storage = makeStorage(existing);
    const registry = new ProxyProviderRegistry([ASOCKS]);
    const service = new ProxyClientService(registry, storage, configMock);

    await service.releaseProxy('slot_existing');
    expect(ASOCKS.releaseSlot).toHaveBeenCalledWith({
      stickySessionId: 'sess_old',
    });
    expect(storage.deleteSlot).toHaveBeenCalled();
  });

  it('releaseProxy throws ProxyNotFoundError for missing slot', async () => {
    const storage = makeStorage();
    const registry = new ProxyProviderRegistry([ASOCKS]);
    const service = new ProxyClientService(registry, storage, configMock);

    await expect(service.releaseProxy('slot_missing')).rejects.toMatchObject(
      {
        code: ProxyErrorCode.SLOT_NOT_FOUND,
      },
    );
  });

  it('rotateProxy returns a new slot and releases the old one', async () => {
    const now = new Date();
    const existing: ProxySlot = {
      id: 'slot_old',
      organizationId: 'org-1',
      providerName: ProxyProviderName.ASocks,
      host: 'old.example.com',
      port: 1080,
      username: 'u',
      password: 'p',
      proxySubType: ProxySubType.Mobile,
      countryCode: 'US',
      stickySessionId: 'sess_old',
      allocatedAt: now,
      expiresAt: new Date(now.getTime() + 30 * 60_000),
    };
    const storage = makeStorage(existing);
    const registry = new ProxyProviderRegistry([ASOCKS]);
    const service = new ProxyClientService(registry, storage, configMock);

    const newSlot = await service.rotateProxy('slot_old');
    expect(newSlot.id).not.toBe('slot_old');
    expect(newSlot.stickySessionId).toContain('rotated');
    expect(ASOCKS.releaseSlot).toHaveBeenCalled();
  });

  it('getProxySlot returns stored slot or null', async () => {
    const storage = makeStorage();
    const registry = new ProxyProviderRegistry([ASOCKS]);
    const service = new ProxyClientService(registry, storage, configMock);

    expect(await service.getProxySlot('does-not-exist')).toBeNull();

    await service.allocateProxy({
      organizationId: 'org-1',
      countryCode: 'US',
      proxySubType: ProxySubType.Mobile,
    });
    const slots = await storage.listSlotsByOrganization('org-1');
    const got = await service.getProxySlot(slots[0].id);
    expect(got).not.toBeNull();
  });

  it('getTrafficStats returns stats from provider', async () => {
    const now = new Date();
    const existing: ProxySlot = {
      id: 'slot_stats',
      organizationId: 'org-1',
      providerName: ProxyProviderName.ASocks,
      host: 'h',
      port: 1,
      username: 'u',
      password: 'p',
      proxySubType: ProxySubType.Mobile,
      countryCode: 'US',
      stickySessionId: 'sess_stats',
      allocatedAt: now,
      expiresAt: new Date(now.getTime() + 30 * 60_000),
    };
    const storage = makeStorage(existing);
    const registry = new ProxyProviderRegistry([ASOCKS]);
    const service = new ProxyClientService(registry, storage, configMock);

    const stats = await service.getTrafficStats('slot_stats');
    expect(stats).toMatchObject({
      slotId: 'slot_stats',
      bytesSent: 1024,
      bytesReceived: 2048,
    });
  });
});
