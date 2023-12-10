import type { PexelsModuleConfig } from './config/configuration';
import { DynamicModule, Module } from '@nestjs/common';
import { PexelsService } from './pexels.service';
import { CacheModule } from '@nestjs/cache-manager';
import { RedisClientOptions } from 'redis';
import { ConfigFactory, ConfigModule, ConfigService } from '@nestjs/config';
import * as redisStore from 'cache-manager-redis-yet';
import { memoryStore } from 'cache-manager/dist/stores/memory';

@Module({})
export class PexelsModule {
  static register(
    configuration: ConfigFactory<PexelsModuleConfig>,
  ): DynamicModule {
    return {
      module: PexelsModule,
      imports: [
        ConfigModule.forRoot({
          load: [configuration],
        }),
        CacheModule.registerAsync<RedisClientOptions>({
          imports: [ConfigModule],
          useFactory: async (configService: ConfigService) => {
            const url = configService.get<string>('redis.url');
            const store = url
              ? await redisStore.redisStore({
                  url,
                })
              : memoryStore();
            return { store };
          },
          inject: [ConfigService],
        }),
      ],
      providers: [
        {
          provide: 'PEXELS_CONFIG',
          useValue: configuration,
        },
        PexelsService,
      ],
      exports: [PexelsService],
    };
  }
}
