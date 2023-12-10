import { DynamicModule, Module } from '@nestjs/common';
import { PexelsService } from './pexels.service';
import { CacheInterceptor, CacheModule } from '@nestjs/cache-manager';
import { RedisClientOptions } from 'redis';
import { ConfigFactory, ConfigModule, ConfigService } from '@nestjs/config';
import * as redisStore from 'cache-manager-redis-yet';
import { memoryStore } from 'cache-manager/dist/stores/memory';
import { APP_INTERCEPTOR } from '@nestjs/core';
import type { RedisConfig, CacheConfig, PexelsConfig } from './config';

@Module({})
export class PexelsModule {
  static register(
    config: ConfigFactory<RedisConfig & CacheConfig & PexelsConfig>,
  ): DynamicModule {
    return {
      module: PexelsModule,
      imports: [
        ConfigModule.forRoot({
          load: [config],
        }),
        CacheModule.registerAsync<RedisClientOptions>({
          imports: [ConfigModule],
          useFactory: async (configService: ConfigService) => {
            const { url } = configService.get<RedisConfig>('redis')!;
            const { ttl, max } = configService.get<CacheConfig>('cache')!;
            // const { url } = configService.get<RedisConfig>('redis');
            // const { ttl, max } = configService.get('cache');
            const store = url
              ? await redisStore.redisStore({
                  url,
                })
              : memoryStore();
            return {
              store,
              ttl, // seconds
              max, // maximum number of items in cache
            };
          },
          inject: [ConfigService],
        }),
      ],
      providers: [
        {
          provide: 'PEXELS_CONFIG',
          useValue: configuration,
        },
        {
          provide: APP_INTERCEPTOR,
          useClass: CacheInterceptor,
        },
        PexelsService,
      ],
      exports: [PexelsService],
    };
  }
}
