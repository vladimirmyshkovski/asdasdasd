import { ClientsModule, Transport } from '@nestjs/microservices';
import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthModule, AuthService } from '../../auth';
import { PublicationController } from './publication.controller';
import { PublicationService } from './publication.service';
import { PublicationResolver } from './publication.resolver';
import { CMS_PACKAGE_NAME, PUBLICATION_SERVICE_NAME } from './publication.pb';

@Module({
  imports: [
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
    ]),
    AuthModule
  ],
  controllers: [PublicationController],
  providers: [PublicationResolver, PublicationService],
  exports: [PublicationService]
})
export class PublicationModule {}
