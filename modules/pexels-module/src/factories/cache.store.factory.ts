import { ConfigService } from '@nestjs/config';

export default interface CacheStoreFactory {
  create: (configService: ConfigService) => Promise<any>;
}
