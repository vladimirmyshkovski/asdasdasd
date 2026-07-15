import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { ContentService } from './content.service';
import { AuthModule } from '@auth';
import { CONTENT_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { ORGANIZATION_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { ContentResolver } from './content.resolver';
import { ContentController } from './content.controller';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([
      CONTENT_SERVICE_CLIENT_OPTIONS,
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
    ]),
  ],
  providers: [ContentService, ContentResolver],
  exports: [ContentService, ContentResolver],
  controllers: [ContentController],
})
export class ContentModule {}
