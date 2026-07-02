import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { GelModule } from '@kvads/gel-module';
import { ContentService } from './content.service';
import { ContentController } from './content.controller';
import { gelClient as client } from './clients';
import { ContentDatabaseProvider } from './providers/db.provider';
import { ContentCacheProvider } from './providers/cache.provider';

const CONTENT_CACHE_TTL_MS = 60 * 1000;

@Module({
  imports: [
    GelModule.register(client),
    CacheModule.register({
      ttl: CONTENT_CACHE_TTL_MS,
    }),
  ],
  controllers: [ContentController],
  providers: [
    ContentService,
    ContentDatabaseProvider,
    ContentCacheProvider,
  ],
  exports: [
    ContentService,
    ContentDatabaseProvider,
    ContentCacheProvider,
  ],
})
export class ContentModule {}
