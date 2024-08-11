import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bull';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { PublicationActionOrderDatabaseProvider } from './provider';
import { PublicationActionOrderController } from './order.controller';
import { PublicationActionOrderService } from './order.service';
import { PublicationActionOrderConsumer } from './order.consumer';
import { edgedbClient as client } from '../common';

@Module({
  imports: [
    EdgeDBModule.register(client),
    ScheduleModule.forRoot(),
    BullModule.registerQueue({
      name: 'cms:order',
    }),
  ],
  controllers: [PublicationActionOrderController],
  providers: [
    PublicationActionOrderConsumer,
    PublicationActionOrderService,
    PublicationActionOrderDatabaseProvider,
  ],
  exports: [PublicationActionOrderService],
})
export class PublicationModule {}
