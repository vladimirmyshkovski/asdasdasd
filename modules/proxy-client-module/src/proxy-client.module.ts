import {
  DynamicModule,
  Module,
  Provider,
} from '@nestjs/common';
import { ConfigFactory, ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import Redis from 'ioredis';
import { ProxyClientService } from './proxy-client.service';
import { ProxySlotStorage } from './storage/proxy-slot.storage';
import { ProxyProviderRegistry } from './providers/proxy-provider.registry';
import { ASocksProvider } from './providers/asocks.provider';
import { IPRoyalProvider } from './providers/iproyal.provider';

/**
 * ProxyClientModule — public entry point.
 *
 * Usage:
 *   ProxyClientModule.register([
 *     asocksConfig,    // registerAs() result from src/config/asocks.config.ts
 *     iproyalConfig,   // registerAs() result from src/config/iproyal.config.ts
 *     redisConfig,     // registerAs() result from src/config/redis.config.ts
 *   ])
 *
 * Multi-binding pattern for providers: ProxyProviderRegistry injects both
 * concrete provider classes via useFactory, no `multi: true` (deprecated in NestJS 11).
 */
@Module({})
export class ProxyClientModule {
  static register(configs: ConfigFactory[]): DynamicModule {
    const providers: Provider[] = [
      ASocksProvider,
      IPRoyalProvider,
      ProxyProviderRegistry,
      ProxySlotStorage,
      ProxyClientService,
      // Multi-binding: ProxyProviderRegistry accepts both concrete providers
      // via useFactory + inject. Compatible with NestJS 11 strict typing.
      {
        provide: ProxyProviderRegistry.PROVIDERS_TOKEN,
        useFactory: (a: ASocksProvider, b: IPRoyalProvider) => [a, b],
        inject: [ASocksProvider, IPRoyalProvider],
      },
      {
        provide: 'REDIS_CLIENT',
        useFactory: (): Redis => {
          return new Redis({
            host: process.env.REDIS_HOST ?? 'localhost',
            port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
            password: process.env.REDIS_PASSWORD,
          });
        },
      },
    ];

    return {
      module: ProxyClientModule,
      imports: [
        ConfigModule.forRoot({ load: configs, isGlobal: false }),
        HttpModule.registerAsync({
          useFactory: () => ({}),
        }),
      ],
      providers,
      exports: [ProxyClientService],
    };
  }
}
