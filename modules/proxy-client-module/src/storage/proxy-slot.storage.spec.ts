import { Test } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import RedisMock from 'ioredis-mock';
import { ProxySlotStorage } from './proxy-slot.storage';
import { ProxySubType } from '../dto/proxy-sub-type.enum';
import { ProxyProviderName } from '../providers/proxy-provider.enum';
import { ProxySlot } from '../dto/proxy-slot.dto';

const SLOT = {
  id: 'slot_xyz',
  organizationId: 'org-1',
  providerName: ProxyProviderName.ASocks,
  host: 'as.example.com',
  port: 1080,
  username: 'u',
  password: 'p',
  proxySubType: ProxySubType.Mobile,
  countryCode: 'US',
  stickySessionId: 'sess_1',
  allocatedAt: new Date('2026-01-01T00:00:00Z'),
  expiresAt: new Date('2026-01-01T00:30:00Z'),
} as ProxySlot;

describe('ProxySlotStorage (Redis)', () => {
  let storage: ProxySlotStorage;
  let mockRedis: InstanceType<typeof RedisMock>;

  beforeEach(async () => {
    mockRedis = new RedisMock();
    const module = await Test.createTestingModule({
      providers: [
        ProxySlotStorage,
        { provide: 'REDIS_CLIENT', useValue: mockRedis },
      ],
    }).compile();
    storage = module.get(ProxySlotStorage);
  });

  afterEach(async () => {
    await mockRedis.flushall();
    mockRedis.disconnect();
  });

  it('saveSlot + getSlot round-trips', async () => {
    await storage.saveSlot(SLOT, 1800);
    const got = await storage.getSlot(SLOT.id);
    expect(got).toMatchObject({
      id: SLOT.id,
      organizationId: SLOT.organizationId,
      host: SLOT.host,
      port: SLOT.port,
    });
  });

  it('getSlot returns null for missing slot', async () => {
    const got = await storage.getSlot('does-not-exist');
    expect(got).toBeNull();
  });

  it('saveSlot indexes by organization', async () => {
    await storage.saveSlot(SLOT, 1800);
    const slots = await storage.listSlotsByOrganization('org-1');
    expect(slots).toHaveLength(1);
    expect(slots[0].id).toBe(SLOT.id);
  });

  it('deleteSlot removes both slot and org index', async () => {
    await storage.saveSlot(SLOT, 1800);
    await storage.deleteSlot(SLOT.id, SLOT.organizationId);
    const got = await storage.getSlot(SLOT.id);
    expect(got).toBeNull();
    const slots = await storage.listSlotsByOrganization('org-1');
    expect(slots).toHaveLength(0);
  });

  it('listSlotsByOrganization skips expired (TTL)', async () => {
    // Save with 1 second TTL, then wait
    await storage.saveSlot(SLOT, 1);
    await new Promise((r) => setTimeout(r, 1100));
    const slots = await storage.listSlotsByOrganization('org-1');
    expect(slots).toHaveLength(0);
  }, 3000);
});
