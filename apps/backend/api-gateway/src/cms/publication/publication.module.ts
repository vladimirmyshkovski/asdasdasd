import { ClientsModule, Transport } from '@nestjs/microservices';
import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../../auth';
import { PublicationController } from './publication.controller';
import { PublicationService } from './publication.service';
import { PublicationResolver } from './publication.resolver';
import { CMS_PACKAGE_NAME, PUBLICATION_SERVICE_NAME } from './publication.pb';
import { PlanModule } from '../plan';

@Module({
  imports: [
    forwardRef(() => PlanModule),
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
  providers: [PublicationResolver, PublicationService],
  exports: [PublicationService]
})
export class PublicationModule {}
