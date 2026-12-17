import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { BullModule } from '@nestjs/bull';
import { GelModule } from '@kvads/gel-module';
import { PlanService } from '../plan/plan.service';
import { ContentService } from '../content/content.service';
import { ContentDatabaseProvider } from '../content/providers/db.provider';
import { PlanDatabaseProvider } from '../plan/providers/db.provider';
import {
  TelegramPostGrpcServiseProvider,
  TelegramAppGrpcServiseProvider,
  TelegramChannelGrpcServiseProvider,
} from './provider/';
import { PublicationDatabaseProvider } from './provider/db.provider';
import { PublicationController } from './publication.controller';
import { PublicationService } from './publication.service';
import { PublicationImporter } from './importer/publication.importer';
import { PublicationCrudService } from './crud/publication.crud.service';
import { PublicationPublisherService } from './publisher/publication.publisher.service';
import { PublicationResenderService } from './resender/publication.resender.service';
import { PublicationSyncService } from './sync/publication.sync.service';
import { gelClient as client } from '../common';
import { PublicationConsumer } from './consumer';
import {
  TELEGRAM_APP_SERVICE_CLIENT_OPTIONS,
  TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS,
  TELEGRAM_POST_SERVICE_CLIENT_OPTIONS,
} from '../common/options';
import { ScheduleModule } from '@nestjs/schedule';
import { AuditLogModule } from '../audit-log';

@Module({
  imports: [
    GelModule.register(client),
    BullModule.registerQueue({
      name: 'cms:publication',
    }),
    BullModule.registerQueue({
      name: 'publications:dlq',
    }),
    ScheduleModule.forRoot(),
    ClientsModule.register([
      TELEGRAM_APP_SERVICE_CLIENT_OPTIONS,
      TELEGRAM_POST_SERVICE_CLIENT_OPTIONS,
      TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS,
    ]),
    AuditLogModule,
  ],
  controllers: [PublicationController],
  providers: [
    PlanService,
    PlanDatabaseProvider,
    ContentService,
    ContentDatabaseProvider,
    PublicationService,
    PublicationImporter,
    PublicationCrudService,
    PublicationPublisherService,
    PublicationResenderService,
    PublicationSyncService,
    TelegramAppGrpcServiseProvider,
    TelegramPostGrpcServiseProvider,
    TelegramChannelGrpcServiseProvider,
    PublicationDatabaseProvider,
    PublicationConsumer,
  ],
  exports: [PublicationService],
})
export class PublicationModule {}
