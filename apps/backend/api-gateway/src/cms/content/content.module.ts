import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { ContentService } from './content.service';
import { AuthModule } from '../../auth';
import { CONTENT_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { ContentResolver } from './content.resolver';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([CONTENT_SERVICE_CLIENT_OPTIONS]),
  ],
  providers: [ContentService, ContentResolver],
  exports: [ContentService, ContentResolver],
})
export class ContentModule {}
