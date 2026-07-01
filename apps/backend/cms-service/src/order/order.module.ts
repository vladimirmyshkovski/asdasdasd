import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { GelModule } from '@kvads/gel-module';
import { PublicationActionOrderDatabaseProvider } from './provider';
import { PublicationActionOrderController } from './order.controller';
import { PublicationActionOrderService } from './order.service';
import { PublicationActionOrderConsumer } from './order.consumer';
import { OrderPaymentService } from './payment/order.payment.service';
import { OrderReactionService } from './reaction/order.reaction.service';
import { OrderLifecycleService } from './lifecycle/order.lifecycle.service';
import { gelClient as client } from '../common';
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
    GelModule.register(client),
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
    OrderPaymentService,
    OrderReactionService,
    OrderLifecycleService,
  ],
  exports: [PublicationActionOrderService],
})
export class PublicationActionOrderModule {}
