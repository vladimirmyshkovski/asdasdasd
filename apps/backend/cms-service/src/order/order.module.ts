import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bull';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { PublicationActionOrderDatabaseProvider } from './provider';
import { PublicationActionOrderController } from './order.controller';
import { PublicationActionOrderService } from './order.service';
import { PublicationActionOrderConsumer } from './order.consumer';
import { edgedbClient as client } from '../common';
import { PublicationModule } from '../publication';
import { ClientsModule } from '@nestjs/microservices';
import {
  PAYMENT_AMOUNT_SERVICE_CLIENT_OPTIONS,
  PAYMENT_CURRENCY_SERVICE_CLIENT_OPTIONS,
  PAYMENT_OPERATION_SERVICE_CLIENT_OPTIONS,
  TELEGRAM_APP_SERVICE_CLIENT_OPTIONS,
  TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS,
  TELEGRAM_POST_SERVICE_CLIENT_OPTIONS,
} from '../common/options';

@Module({
  imports: [
    EdgeDBModule.register(client),
    BullModule.registerQueue({
      name: 'cms:order',
    }),
    PublicationModule,
    ClientsModule.register([
      TELEGRAM_APP_SERVICE_CLIENT_OPTIONS,
      TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS,
      PAYMENT_CURRENCY_SERVICE_CLIENT_OPTIONS,
      PAYMENT_AMOUNT_SERVICE_CLIENT_OPTIONS,
      PAYMENT_OPERATION_SERVICE_CLIENT_OPTIONS,
      TELEGRAM_POST_SERVICE_CLIENT_OPTIONS,
    ]),
    //ScheduleModule.forRoot(),
  ],
  controllers: [PublicationActionOrderController],
  providers: [
    PublicationActionOrderConsumer,
    PublicationActionOrderService,
    PublicationActionOrderDatabaseProvider,
  ],
  exports: [PublicationActionOrderService],
})
export class PublicationActionOrderModule {}
