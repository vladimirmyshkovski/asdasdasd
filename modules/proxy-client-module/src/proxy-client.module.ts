import {
  DynamicModule,
  Module,
  Provider,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import Redis from 'ioredis';
import { ProxyClientService } from './proxy-client.service';
import { ProxySlotStorage } from './storage/proxy-slot.storage';
import { ProxyProviderRegistry } from './providers/proxy-provider.registry';
import { ASocksProvider } from './providers/asocks.provider';
import { IPRoyalProvider } from './providers/iproyal.provider';
import { PROXY_PROVIDER } from './providers/proxy-provider.interface';
import {
  asocksConfig,
  iproyalConfig,
  redisConfig,
} from './config';

/**
 * ProxyClientModule — public entry point.
 *
 * Usage:
 *   ProxyClientModule.register({
 *     asocks: { apiKey, baseUrl },
 *     iproyal: { apiKey, baseUrl },
 *     redis: { host, port, password? },
 *     defaultStickyDurationMinutes: 30,
 *     defaultProxySubType: ProxySubType.Residential,
 *   })
 */
@Module({})
export class ProxyClientModule {
  static register(config: {
    asocks: ReturnType<typeof asocksConfig>;
    iproyal: ReturnType<typeof iproyalConfig>;
    redis: ReturnType<typeof redisConfig>;
  }): DynamicModule {
    const providerBindings: Provider[] = [
      ASocksProvider,
      IPRoyalProvider,
      ProxyProviderRegistry,
      ProxySlotStorage,
      ProxyClientService,
      // Multi-binding for ProxyProviderRegistry
      { provide: PROXY_PROVIDER, useExisting: ASocksProvider, multi: true },
      {
        provide: PROXY_PROVIDER,
        useExisting: IPRoyalProvider,
        multi: true,
      },
    ];

    return {
      module: ProxyClientModule,
      imports: [
        ConfigModule.forRoot({
          load: [config.asocks, config.iproyal, config.redis],
        }),
        HttpModule.registerAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: () => ({}),
        }),
      ],
      providers: [
        ...providerBindings,
        {
          provide: 'REDIS_CLIENT',
          inject: [ConfigService],
          useFactory: (cfg: ConfigService): Redis => {
            return new Redis({
              host: cfg.get<string>('redis.host', 'localhost'),
              port: cfg.get<number>('redis.port', 6379),
              password: cfg.get<string | undefined>('redis.password'),
            });
          },
        },
      ],
      exports: [ProxyClientService],
    };
  }
}
