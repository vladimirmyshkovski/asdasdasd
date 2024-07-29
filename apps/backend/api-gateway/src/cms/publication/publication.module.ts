import { ClientsModule } from '@nestjs/microservices';
import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../../auth';
import { PublicationController } from './publication.controller';
import { PublicationService } from './publication.service';
import { PublicationResolver } from './publication.resolver';
import { PlanModule } from '../plan';
import { PUBLICATION_SERVICE_CLIENT_OPTIONS } from '../../common';
import { ContentModule } from '../content';

@Module({
  imports: [
    forwardRef(() => PlanModule),
    forwardRef(() => ContentModule),
    AuthModule,
    ClientsModule.register([PUBLICATION_SERVICE_CLIENT_OPTIONS]),
  ],
  controllers: [PublicationController],
  providers: [PublicationResolver, PublicationService],
  exports: [PublicationService],
})
export class PublicationModule {}
