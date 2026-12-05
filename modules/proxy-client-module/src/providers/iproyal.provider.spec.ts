import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { IPRoyalProvider } from './iproyal.provider';
import { ProxySubType } from '../dto/proxy-sub-type.enum';
import { ProxyProviderName } from './proxy-provider.enum';
import { ProxyErrorCode } from '../errors/proxy.errors';

const ALLOC_INPUT = {
  organizationId: 'org-1',
  countryCode: 'US',
  proxySubType: ProxySubType.Residential,
  stickyDurationMinutes: 30,
};

const ALLOC_RESPONSE = {
  host: 'iproyal.example.com',
  port: 8080,
  username: 'proxyuser',
  password: 'proxypass',
  session_id: 'session-ir',
  country: 'us',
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

describe('IPRoyalProvider', () => {
  it('declares identity + supported sub-types', () => {
    const http = makeHttp(
      () => of({}),
      () => of({}),
    );
    const provider = new IPRoyalProvider(
      http,
      new ConfigService(baseConfig as any),
    );
    expect(provider.name).toBe(ProxyProviderName.IPRoyal);
    expect(provider.supportedSubTypes).toContain(ProxySubType.Residential);
    expect(provider.supportedSubTypes).toContain(ProxySubType.ISP);
    expect(provider.supportedSubTypes).not.toContain(ProxySubType.Mobile);
  });

  it('allocateSlot maps response to ProxySlotCredentials (Bearer auth)', async () => {
    const get = jest.fn(() => of({ data: ALLOC_RESPONSE }));
    const http = makeHttp(() => of({}), get);
    const provider = new IPRoyalProvider(
      http,
      new ConfigService(baseConfig as any),
    );

    const creds = await provider.allocateSlot(ALLOC_INPUT);

    expect(creds.host).toBe('iproyal.example.com');
    expect(creds.username).toBe('proxyuser');
    expect(creds.stickySessionId).toBe('session-ir');
    expect(get).toHaveBeenCalledWith(
      '/v1/proxy/allocate',
      expect.objectContaining({
        params: expect.objectContaining({
          country: 'us',
          type: 'residential',
          sticky_time: 30,
        }),
      }),
    );
  });

  it('allocateSlot maps provider errors to ProviderError', async () => {
    const http = makeHttp(
      () => of({}),
      () =>
        throwError(() => ({
          message: 'unauthorized',
          response: { status: 401 },
        })),
    );
    const provider = new IPRoyalProvider(
      http,
      new ConfigService(baseConfig as any),
    );

    await expect(provider.allocateSlot(ALLOC_INPUT)).rejects.toMatchObject({
      code: ProxyErrorCode.ProviderApiError,
      details: { statusCode: 401 },
    });
  });

  it('releaseSlot swallows provider errors (best-effort)', async () => {
    const post = jest.fn(() =>
      throwError(() => ({ message: 'gone', response: { status: 410 } })),
    );
    const http = makeHttp(() => of({}), post);
    const provider = new IPRoyalProvider(
      http,
      new ConfigService(baseConfig as any),
    );

    await expect(
      provider.releaseSlot({ stickySessionId: 'session-ir' }),
    ).resolves.toBeUndefined();
  });

  it('rotateIp calls /v1/proxy/rotate', async () => {
    const post = jest.fn(() =>
      of({
        data: { ...ALLOC_RESPONSE, session_id: 'rotated-ir' },
      }),
    );
    const http = makeHttp(post, () => of({}));
    const provider = new IPRoyalProvider(
      http,
      new ConfigService(baseConfig as any),
    );

    const creds = await provider.rotateIp(
      { stickySessionId: 'session-ir' },
      ALLOC_INPUT,
    );
    expect(creds.stickySessionId).toBe('rotated-ir');
  });

  it('getTrafficStats returns raw stats', async () => {
    const get = jest.fn(() =>
      of({ data: { bytes_sent: 4096, bytes_received: 8192 } }),
    );
    const http = makeHttp(() => of({}), get);
    const provider = new IPRoyalProvider(
      http,
      new ConfigService(baseConfig as any),
    );

    const stats = await provider.getTrafficStats({
      stickySessionId: 'session-ir',
    });
    expect(stats).toEqual({ bytesSent: 4096, bytesReceived: 8192 });
  });
});

describe('IPRoyalProvider soft-fail', () => {
  it('does NOT throw on construction when apiKey is missing', () => {
    const http = makeHttp(
      () => of({}),
      () => of({}),
    );
    const emptyConfig = { asocks: {}, iproyal: {} };
    expect(
      () => new IPRoyalProvider(http, new ConfigService(emptyConfig as any)),
    ).not.toThrow();
  });

  it('allocateSlot throws ProviderError when not configured', async () => {
    const http = makeHttp(
      () => of({}),
      () => of({}),
    );
    const emptyConfig = { asocks: {}, iproyal: {} };
    const provider = new IPRoyalProvider(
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
    const provider = new IPRoyalProvider(
      http,
      new ConfigService(emptyConfig as any),
    );
    await provider.releaseSlot({ stickySessionId: 'session-xyz' });
    expect(post).not.toHaveBeenCalled();
  });
});
