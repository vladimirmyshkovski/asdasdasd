import { CacheStore } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';

export default interface CacheStoreFactory {
  create: (configService: ConfigService) => Promise<CacheStore>;
}
