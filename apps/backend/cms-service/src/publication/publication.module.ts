import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { BullModule } from '@nestjs/bull';
import { PlanService } from '../plan/plan.service';
import { ContentService } from '../content/content.service';
import { ContentDatabaseProvider } from '../content/providers/db.provider';
import { PlanDatabaseProvider } from '../plan/providers/db.provider';
import { TelegramAppGrcpServiseProvider } from './grcpProviders/appGrcp.provider';
import { ClientsModule, Transport } from '@nestjs/microservices';
import {
  TELEGRAM_APP_SERVICE_NAME,
  TELEGRAM_PACKAGE_NAME as TELEGRAM_APP_PACKAGE_NAME,
} from './app.pb';
import {
  TELEGRAM_POST_SERVICE_NAME,
  TELEGRAM_PACKAGE_NAME as TELEGRAM_POST_PACKAGE_NAME,
} from './post.pb';
import { TelegramPostGrcpServiseProvider } from './grcpProviders/postGrcp.provider';
import { PublicationDatabaseProvider } from './dbProviders/db.provider';
import { PublicationController } from './publication.controller';
import { PublicationService } from './publication.service';
import { edgedbClient as client } from './client';
import { PublicationConsumer } from './consumer';
import { PublicationJobDatabaseProvider } from './dbProviders/jobDB.provider';

@Module({
  imports: [
    EdgeDBModule.register(client),
    ScheduleModule.forRoot(),
    BullModule.registerQueue({
      name: 'cms:publication',
    }),
    ClientsModule.register([
      {
        name: TELEGRAM_APP_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: TELEGRAM_APP_PACKAGE_NAME,
          protoPath: '../../../proto/telegram/app.proto',
          url: 'localhost:4003',
        },
      },
      {
        name: TELEGRAM_POST_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: TELEGRAM_POST_PACKAGE_NAME,
          protoPath: '../../../proto/telegram/post.proto',
          url: 'localhost:4003',
        },
      },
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
