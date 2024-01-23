import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { PublicationController } from './publication.controller';
import { PublicationService } from './publication.service';
import { PlanService } from '../plan/plan.service';
import { ContentService } from '../content/content.service';
import { edgedbClient as client } from './clients';
import { ContentDatabaseProvider } from '../content/providers/db.provider';
import { PlanDatabaseProvider } from '../plan/providers/db.provider';
import { PostService } from '../post';
import { PostDatabaseProvider } from '../post/providers/db.provider';
import { ProviderDatabaseProvider } from './providers/db.provider';

@Module({
  imports: [
    EdgeDBModule.register(client),
    ScheduleModule.forRoot(),
    /*
    ClientsModule.register([
      {
        name: CHANNEL_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          url: 'channel-service:1234',
          package: CHANNEL_PACKAGE_NAME,
          protoPath: join('node_modules/@kvads/proto/proto/channel.proto'),
        },
      },
    ]),
    */
  ],
  controllers: [PublicationController],
  providers: [
    PlanService,
    PlanDatabaseProvider,
    ContentService,
    ContentDatabaseProvider,
    PostService,
    PostDatabaseProvider,
    PublicationService,
    ProviderDatabaseProvider,
  ],
  exports: [PublicationService],
})
export class PublicationModule {}
