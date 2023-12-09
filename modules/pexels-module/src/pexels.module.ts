import { DynamicModule, Module } from '@nestjs/common';
import { PexelsService } from './pexels.service';
import { CacheModule } from '@nestjs/cache-manager';
import { RedisClientOptions } from 'redis';
import { ConfigFactory, ConfigModule, ConfigService } from '@nestjs/config';
import * as redisStore from 'cache-manager-redis-yet';
import type { PexelsModuleConfig } from './config/configuration';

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
          useFactory: async (configService: ConfigService) => ({
            store: await redisStore.redisStore({
              url: configService.get(configService.get<string>('redis.url')!),
            }),
          }),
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
