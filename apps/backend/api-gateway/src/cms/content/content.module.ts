import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { ContentService } from './content.service';
import { AuthModule } from '../../auth';
import { CONTENT_SERVICE_CLIENT_OPTIONS } from '../../common';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([CONTENT_SERVICE_CLIENT_OPTIONS]),
  ],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}
