import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ClientsModule } from '@nestjs/microservices';
import { GelModule } from '@kvads/gel-module';
import { gelClient } from '../channel/clients';
import { CommonModule } from '../common/common.module';
import { PUBLICATION_SERVICE_CLIENT_OPTIONS } from '../common/options';
import { TelegramPostModule } from '../post';
import { AutoImportConsumer } from './autoimport.consumer';
import { AutoImportService } from './autoimport.service';
import { AutoImportWatcher } from './autoimport.watcher';
import { AutoImportDatabaseProvider } from './provider/autoimport.db.provider';
import { CmsPublicationGrpcProvider } from './provider/cms.grpc.provider';
import { AutoImportLeaderProvider } from './provider/leader.provider';

/**
 * Auto-import of the telegram messages as publications.
 *
 * The watcher listens to the new messages of the channels with auto-import
 * enabled and creates an import job for every message (or album). Only the
 * messages that are published while the watcher listens are imported — the
 * history of the channel is never read. The consumer of the job asks
 * cms-service to create the publication and moves the watermark of the
 * channel forward.
 *
 * The edits and the deletions of the imported messages produce a
 * synchronization job: the consumer asks cms-service for the next version of
 * the content of the publication and follows the new content rows.
 */
@Module({
  imports: [
    BullModule.registerQueue({
      name: 'telegram:autoimport',
    }),
    GelModule.register(gelClient),
    CommonModule,
    ClientsModule.register([PUBLICATION_SERVICE_CLIENT_OPTIONS]),
    TelegramPostModule,
  ],
  providers: [
    AutoImportService,
    AutoImportWatcher,
    AutoImportConsumer,
    AutoImportDatabaseProvider,
    AutoImportLeaderProvider,
    CmsPublicationGrpcProvider,
  ],
  exports: [AutoImportService],
})
export class AutoImportModule {}
