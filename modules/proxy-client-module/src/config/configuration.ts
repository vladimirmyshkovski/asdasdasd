import { registerAs } from '@nestjs/config';
import { ProxyClientConfig } from './configuration.interface';
import { ProxySubType } from '../dto/proxy-sub-type.enum';

/**
 * Composite config — consumers pass this to ProxyClientModule.register().
 */
export const proxyClientConfig = registerAs(
  'proxyClient',
  (): ProxyClientConfig => ({
    asocks: {
      apiKey: process.env.ASOCKS_API_KEY ?? '',
      baseUrl:
        process.env.ASOCKS_BASE_URL ?? 'https://api.asocks.com/v2',
    },
    iproyal: {
      apiKey: process.env.IPROYAL_API_KEY ?? '',
      baseUrl:
        process.env.IPROYAL_BASE_URL ?? 'https://api.iproyal.com/v1',
    },
    redis: {
      host: process.env.REDIS_HOST ?? 'localhost',
      port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
      password: process.env.REDIS_PASSWORD,
    },
    defaultStickyDurationMinutes: parseInt(
      process.env.PROXY_DEFAULT_STICKY_MINUTES ?? '30',
      10,
    ),
    defaultProxySubType:
      (process.env.PROXY_DEFAULT_SUB_TYPE as ProxySubType) ??
      ProxySubType.Residential,
  }),
);
