import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { GelModule } from '@kvads/gel-module';
import { RedisClientOptions } from 'redis';
import { config } from '../common';
import { gelClient } from './client';
import { PaymentAmountModule } from '../amount';
import { PaymentOperationDatabaseProvider } from './provider';
import { PaymentOperationService } from './operation.service';
import { PaymentOperationController } from './operation.controller';
import { ConfigService } from '@nestjs/config';
import { redisStore } from 'cache-manager-redis-yet';
import { createCache } from 'cache-manager';

@Module({
  controllers: [PaymentOperationController],
  providers: [PaymentOperationService, PaymentOperationDatabaseProvider],
  imports: [
    GelModule.register(gelClient),
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    CacheModule.registerAsync<RedisClientOptions>({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const redisConfig = configService.get<{ url: string }>('redis') ?? {
          url: 'redis://localhost:6379',
        };
        const cacheConfig = configService.get<{ ttl: number; max: number }>(
          'cache',
        ) ?? {
          ttl: 1000,
          max: 1000,
        };
        const { url } = redisConfig;
        const { ttl, max } = cacheConfig;

        console.debug('url', url);
        console.debug('ttl', ttl);
        console.debug('max', max);

        const store = url
          ? await redisStore({
              url,
            })
          : createCache();
        return {
          store,
          ttl, // seconds
          max, // maximum number of items in cache
        };
      },
      inject: [ConfigService],
    }),
    PaymentAmountModule,
  ],
  exports: [PaymentOperationService],
})
export class PaymentOperationModule {}
