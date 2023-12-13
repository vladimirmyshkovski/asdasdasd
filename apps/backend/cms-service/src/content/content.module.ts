import { Module } from '@nestjs/common';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { ContentService } from './content.service';
import { ContentController } from './content.controller';
import { edgedbClient as client } from './clients';
import { ContentDatabaseProvider } from './providers/db.provider';

@Module({
  imports: [EdgeDBModule.register(client)],
  controllers: [ContentController],
  providers: [ContentService, ContentDatabaseProvider],
  exports: [ContentService, ContentDatabaseProvider],
})
export class ContentModule {}
