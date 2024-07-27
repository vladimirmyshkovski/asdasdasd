import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { BullModule } from '@nestjs/bull';
import { PlanService } from '../plan/plan.service';
import { ContentService } from '../content/content.service';
import { ContentDatabaseProvider } from '../content/providers/db.provider';
import { PlanDatabaseProvider } from '../plan/providers/db.provider';
import { TelegramAppGrcpServiseProvider } from './grcpProviders/appGrcp.provider';
import { ClientsModule } from '@nestjs/microservices';
import { TelegramPostGrcpServiseProvider } from './grcpProviders/postGrcp.provider';
import { PublicationDatabaseProvider } from './dbProviders/db.provider';
import { PublicationController } from './publication.controller';
import { PublicationService } from './publication.service';
import { edgedbClient as client } from './client';
import { PublicationConsumer } from './consumer';
import { PublicationJobDatabaseProvider } from './dbProviders/jobDB.provider';
import {
  TELEGRAM_APP_SERVICE_CLIENT_OPTIONS,
  TELEGRAM_POST_SERVICE_CLIENT_OPTIONS,
} from '../common/options';

@Module({
  imports: [
    EdgeDBModule.register(client),
    ScheduleModule.forRoot(),
    BullModule.registerQueue({
      name: 'cms:publication',
    }),
    ClientsModule.register([
      TELEGRAM_APP_SERVICE_CLIENT_OPTIONS,
      TELEGRAM_POST_SERVICE_CLIENT_OPTIONS,
    ]),
  ],

  controllers: [PublicationController],
  providers: [
    PlanService,
    PlanDatabaseProvider,
    ContentService,
    ContentDatabaseProvider,
    PublicationService,
    TelegramAppGrcpServiseProvider,
    TelegramPostGrcpServiseProvider,
    PublicationDatabaseProvider,
    PublicationJobDatabaseProvider,
    PublicationConsumer,
    PublicationService,
  ],
  exports: [PublicationService],
})
export class PublicationModule {}
