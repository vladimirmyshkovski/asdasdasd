import { ClientsModule } from '@nestjs/microservices';
import { Module, forwardRef } from '@nestjs/common';
import { PUBLICATION_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { ORGANIZATION_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { AuthModule } from '@auth';
import { PublicationController } from './publication.controller';
import { PublicationService } from './publication.service';
import { PublicationResolver } from './publication.resolver';
import { PlanModule } from '../plan';
import { ContentModule } from '../content';
import { TelegramChannelModule } from '../../telegram';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => PlanModule),
    forwardRef(() => ContentModule),
    forwardRef(() => TelegramChannelModule),
    ClientsModule.register([
      PUBLICATION_SERVICE_CLIENT_OPTIONS,
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
    ]),
  ],
  controllers: [PublicationController],
  providers: [PublicationResolver, PublicationService],
  exports: [PublicationResolver, PublicationService],
})
export class PublicationModule {}
