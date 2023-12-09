import { Module } from '@nestjs/common';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { ContentService } from './content.service';
import { ContentController } from './content.controller';

@Module({
  imports: [EdgeDBModule],
  controllers: [ContentController],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}
