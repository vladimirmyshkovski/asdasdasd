jest.mock('telegram', () => ({
  TelegramClient: jest.fn().mockImplementation(() => ({
    connected: false,
    connect: jest.fn(async function (this: { connected: boolean }) {
      this.connected = true;
    }),
    disconnect: jest.fn(async function (this: { connected: boolean }) {
      this.connected = false;
    }),
    destroy: jest.fn(async function (this: { connected: boolean }) {
      this.connected = false;
    }),
  })),
}));

jest.mock('telegram/sessions/StringSession', () => ({
  StringSession: jest
    .fn()
    .mockImplementation((session: string) => ({ session })),
}));

import { SchedulerRegistry } from '@nestjs/schedule';
import { TelegramClient } from 'telegram';
import { TelegramClientProvider } from './client.provider';

type FakeClient = TelegramClient & {
  connected: boolean;
  connect: jest.Mock;
  disconnect: jest.Mock;
  destroy: jest.Mock;
};

function createSchedulerRegistryStub() {
  const timeouts = new Map<string, NodeJS.Timeout>();
  return {
    timeouts,
    registry: {
      doesExist: jest.fn((_type: string, name: string) => timeouts.has(name)),
      addTimeout: jest.fn((name: string, timeout: NodeJS.Timeout) => {
        timeouts.set(name, timeout);
      }),
      deleteTimeout: jest.fn((name: string) => {
        const timeout = timeouts.get(name);
        if (timeout) clearTimeout(timeout);
        timeouts.delete(name);
      }),
    } as unknown as SchedulerRegistry,
  };
}

describe('TelegramClientProvider', () => {
  const input = {
    stringSession: 'session',
    apiId: 123,
    apiHash: 'hash',
    options: { connectionRetries: 5 },
    appId: 'app-1',
  };

  let provider: TelegramClientProvider;
  let scheduler: ReturnType<typeof createSchedulerRegistryStub>;

  beforeEach(() => {
    scheduler = createSchedulerRegistryStub();
    provider = new TelegramClientProvider(scheduler.registry);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('creates the client once and reuses it', () => {
    const first = provider.getClient(input);
    const second = provider.getClient(input);
    expect(first).toBe(second);
  });

  it('connects the client and returns it', async () => {
    const client = provider.getClient(input) as unknown as FakeClient;
    const connected = await provider.connect(input.apiId);
    expect(client.connect).toHaveBeenCalledTimes(1);
    expect(connected).toBe(client);
  });

  it('does not reconnect an already connected client', async () => {
    const client = provider.getClient(input) as unknown as FakeClient;
    await provider.connect(input.apiId);
    await provider.connect(input.apiId);
    expect(client.connect).toHaveBeenCalledTimes(1);
  });

  it('keeps the client in the pool after destroy so it is recreated', async () => {
    const client = provider.getClient(input) as unknown as FakeClient;
    await provider.connect(input.apiId);

    await provider.destroyClient(input.apiId);

    expect(client.destroy).toHaveBeenCalledTimes(1);
    expect(provider.isConnected(input.apiId)).toBe(false);

    const recreated = provider.getClient(input) as unknown as FakeClient;
    expect(recreated).not.toBe(client);
  });

  it('invalidates the client of the application', async () => {
    const client = provider.getClient(input) as unknown as FakeClient;
    await provider.connect(input.apiId);

    await provider.invalidateByAppId('app-1');

    expect(client.destroy).toHaveBeenCalledTimes(1);
    expect(provider.getClient(input)).not.toBe(client);
  });

  it('does not touch clients of other applications', async () => {
    const client = provider.getClient(input) as unknown as FakeClient;
    await provider.connect(input.apiId);

    await provider.invalidateByAppId('another-app');

    expect(client.destroy).not.toHaveBeenCalled();
  });

  it('disconnects gracefully and keeps the instance in the pool', async () => {
    const client = provider.getClient(input) as unknown as FakeClient;
    await provider.connect(input.apiId);

    await provider.disconnect(input.apiId);

    expect(client.disconnect).toHaveBeenCalledTimes(1);
    expect(client.destroy).not.toHaveBeenCalled();
    expect(provider.getClient(input)).toBe(client);
  });

  it('keeps manual clients alive and skips the idle timer for them', async () => {
    const client = provider.getClient(input) as unknown as FakeClient;
    provider.setManualMode(input.apiId, true);

    await provider.connect(input.apiId);

    expect(provider.isManualMode(input.apiId)).toBe(true);
    expect(scheduler.registry.addTimeout).not.toHaveBeenCalled();
    expect(client.connect).toHaveBeenCalledTimes(1);
  });

  it('disconnects every client on module destroy', async () => {
    const client = provider.getClient(input) as unknown as FakeClient;
    await provider.connect(input.apiId);

    await provider.onModuleDestroy();

    expect(client.disconnect).toHaveBeenCalledTimes(1);
    expect(client.destroy).not.toHaveBeenCalled();
  });
});
