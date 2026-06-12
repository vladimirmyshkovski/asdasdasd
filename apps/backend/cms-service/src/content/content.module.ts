import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { ContentService } from './content.service';
import { ContentController } from './content.controller';
import { gelClient as client } from './clients';
import { ContentDatabaseProvider } from './providers/db.provider';

@Module({
  imports: [GelModule.register(client)],
  controllers: [ContentController],
  providers: [ContentService, ContentDatabaseProvider],
  exports: [ContentService, ContentDatabaseProvider],
})
export class ContentModule {}
