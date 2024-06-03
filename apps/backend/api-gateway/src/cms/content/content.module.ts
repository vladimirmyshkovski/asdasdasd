import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { CMS_PACKAGE_NAME } from '../publication/publication.pb';
import { CONTENT_SERVICE_NAME } from './content.pb';
import { ContentService } from './content.service';
import { AuthModule } from '../../auth';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([
      {
        name: CONTENT_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          protoPath: '../../../proto/cms/content.proto',
          url: 'localhost:4003',
          package: CMS_PACKAGE_NAME,
        },
      },
    ]),
  ],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}
