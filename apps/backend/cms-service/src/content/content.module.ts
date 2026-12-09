import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { ContentService } from './content.service';
import { ContentController } from './content.controller';
import { gelClient as client } from './clients';
import { ContentDatabaseProvider } from './providers/db.provider';
import { AuditLogModule } from '../audit-log';

@Module({
  imports: [GelModule.register(client), AuditLogModule],
  controllers: [ContentController],
  providers: [ContentService, ContentDatabaseProvider],
  exports: [ContentService, ContentDatabaseProvider],
})
export class ContentModule {}
