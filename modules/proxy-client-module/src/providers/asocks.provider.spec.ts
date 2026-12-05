import { Test } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { ASocksProvider } from './asocks.provider';
import { ProxySubType } from '../dto/proxy-sub-type.enum';
import { ProxyProviderName } from './proxy-provider.enum';
import { ProxyErrorCode } from '../errors/proxy.errors';

const ALLOC_INPUT = {
  organizationId: 'org-1',
  countryCode: 'US',
  proxySubType: ProxySubType.Mobile,
  stickyDurationMinutes: 30,
};

const ALLOC_RESPONSE = {
  host: 'asocks.example.com',
  port: 1080,
  user: 'user',
  pass: 'pass',
  sticky_id: 'session-xyz',
  expires_at: new Date(Date.now() + 30 * 60_000).toISOString(),
};

function makeHttp(postImpl: any, getImpl: any) {
  const noopInterceptor = { use: () => 0, eject: () => true };
  return {
    post: postImpl,
    get: getImpl,
    axiosRef: {
      defaults: { headers: {} as Record<string, string> },
      interceptors: {
        request: noopInterceptor,
        response: noopInterceptor,
      },
    },
  } as unknown as HttpService;
}

const baseConfig = {
  asocks: { apiKey: 'sk_test', baseUrl: 'https://asocks.test' },
  iproyal: { apiKey: 'ir_test', baseUrl: 'https://iproyal.test' },
};

describe('ASocksProvider', () => {
  it('declares identity + supported sub-types', () => {
    const http = makeHttp(
      () => of({}),
      () => of({}),
    );
    const provider = new ASocksProvider(
      http,
      new ConfigService(baseConfig as any),
    );
    expect(provider.name).toBe(ProxyProviderName.ASocks);
    expect(provider.supportedSubTypes).toContain(ProxySubType.Mobile);
    expect(provider.supportedSubTypes).toContain(ProxySubType.Residential);
    expect(provider.supportedSubTypes).not.toContain(ProxySubType.ISP);
  });

  it('allocateSlot returns ProxySlotCredentials', async () => {
    const post = jest.fn(() => of({ data: ALLOC_RESPONSE }));
    const http = makeHttp(post, () => of({}));
    const provider = new ASocksProvider(
      http,
      new ConfigService(baseConfig as any),
    );

    const creds = await provider.allocateSlot(ALLOC_INPUT);

    expect(creds.host).toBe('asocks.example.com');
    expect(creds.port).toBe(1080);
    expect(creds.username).toBe('user');
    expect(creds.password).toBe('pass');
    expect(creds.stickySessionId).toBe('session-xyz');
    expect(post).toHaveBeenCalledWith(
      '/proxy/allocate',
      expect.objectContaining({
        country: 'US',
        type: 'mobile',
        sticky_time: 30,
      }),
    );
  });

  it('allocateSlot maps provider errors to ProviderError', async () => {
    const http = makeHttp(
      () =>
        throwError(() => ({
          message: 'bad gateway',
          response: { status: 502 },
        })),
      () => of({}),
    );
    const provider = new ASocksProvider(
      http,
      new ConfigService(baseConfig as any),
    );

    await expect(provider.allocateSlot(ALLOC_INPUT)).rejects.toMatchObject({
      code: ProxyErrorCode.ProviderApiError,
      details: { statusCode: 502 },
    });
  });

  it('releaseSlot does not throw on provider errors (best-effort)', async () => {
    const post = jest.fn(() =>
      throwError(() => ({ message: 'gone', response: { status: 410 } })),
    );
    const http = makeHttp(post, () => of({}));
    const provider = new ASocksProvider(
      http,
      new ConfigService(baseConfig as any),
    );

    await expect(
      provider.releaseSlot({ stickySessionId: 'session-xyz' }),
    ).resolves.toBeUndefined();
  });

  it('rotateIp calls /proxy/rotate and returns new credentials', async () => {
    const post = jest.fn(() =>
      of({
        data: {
          ...ALLOC_RESPONSE,
          sticky_id: 'session-rotated',
        },
      }),
    );
    const http = makeHttp(post, () => of({}));
    const provider = new ASocksProvider(
      http,
      new ConfigService(baseConfig as any),
    );

    const creds = await provider.rotateIp(
      { stickySessionId: 'session-xyz' },
      ALLOC_INPUT,
    );
    expect(creds.stickySessionId).toBe('session-rotated');
  });

  it('getTrafficStats returns raw stats', async () => {
    const get = jest.fn(() =>
      of({ data: { bytes_sent: 1024, bytes_received: 2048 } }),
    );
    const http = makeHttp(() => of({}), get);
    const provider = new ASocksProvider(
      http,
      new ConfigService(baseConfig as any),
    );

    const stats = await provider.getTrafficStats({
      stickySessionId: 'session-xyz',
    });
    expect(stats).toEqual({ bytesSent: 1024, bytesReceived: 2048 });
  });
});

describe('ASocksProvider soft-fail', () => {
  it('does NOT throw on construction when apiKey is missing', () => {
    const http = makeHttp(
      () => of({}),
      () => of({}),
    );
    const emptyConfig = { asocks: {}, iproyal: {} };
    expect(
      () => new ASocksProvider(http, new ConfigService(emptyConfig as any)),
    ).not.toThrow();
  });

  it('allocateSlot throws ProviderError when not configured', async () => {
    const http = makeHttp(
      () => of({}),
      () => of({}),
    );
    const emptyConfig = { asocks: {}, iproyal: {} };
    const provider = new ASocksProvider(
      http,
      new ConfigService(emptyConfig as any),
    );
    await expect(
      provider.allocateSlot({
        organizationId: 'org-1',
        countryCode: 'US',
        proxySubType: ProxySubType.Residential,
        stickyDurationMinutes: 30,
      }),
    ).rejects.toThrow();
  });

  it('releaseSlot returns void without HTTP call when not configured', async () => {
    const post = jest.fn(() => of({}));
    const http = makeHttp(post, () => of({}));
    const emptyConfig = { asocks: {}, iproyal: {} };
    const provider = new ASocksProvider(
      http,
      new ConfigService(emptyConfig as any),
    );
    await provider.releaseSlot({ stickySessionId: 'session-xyz' });
    expect(post).not.toHaveBeenCalled();
  });
});
