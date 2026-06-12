import { ConfigService } from '@nestjs/config';
import CacheStoreFactory from './cache.store.factory';
import * as redisStore from 'cache-manager-redis-yet';

export default class RedisStoreFactory implements CacheStoreFactory {
  public async create(configService: ConfigService): Promise<any> {
    return await redisStore.redisStore({
      url: configService.get(configService.get<string>('redis.url')!),
    });
  }
}
