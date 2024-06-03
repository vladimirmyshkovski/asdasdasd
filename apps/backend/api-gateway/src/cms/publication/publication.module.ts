import { ClientsModule, Transport } from '@nestjs/microservices';
import { Module } from '@nestjs/common';
import { PublicationController } from './publication.controller';
import { PublicationService } from './publication.service';
import { CMS_PACKAGE_NAME, PUBLICATION_SERVICE_NAME } from './publication.pb';
import { AuthModule } from '../../auth';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([
      {
        name: PUBLICATION_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: CMS_PACKAGE_NAME,
          protoPath: '../../../proto/cms/publication.proto',
          url: 'localhost:4003'
        }
      }
    ])
  ],
  controllers: [PublicationController],
  providers: [PublicationService],
  exports: [PublicationService]
})
export class PublicationModule {}
