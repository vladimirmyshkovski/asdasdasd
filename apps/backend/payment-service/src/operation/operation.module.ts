import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { RedisClientOptions } from 'redis';
import { config } from '../common';
import { edgedbClient } from './client';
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
    EdgeDBModule.register(edgedbClient),
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    CacheModule.registerAsync<RedisClientOptions>({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const { url } = configService.get<{ url: string }>('redis')!;
        const { ttl, max } = configService.get<{ ttl: number; max: number }>(
          'cache',
        )!;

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
