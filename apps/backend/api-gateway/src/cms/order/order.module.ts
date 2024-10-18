import { ClientsModule } from '@nestjs/microservices';
import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../../auth';
import {
  PAYMENT_AMOUNT_SERVICE_CLIENT_OPTIONS,
  PUBLICATION_ACTION_ORDER_SERVICE_CLIENT_OPTIONS,
} from '@kvads/common-module';
import { TelegramChannelModule } from '../../telegram';
import { ContentModule } from '../content';
import { PlanModule } from '../plan';
import { PublicationActionOrderService } from './order.service';
import {
  PublicationActionOrderExecutionResolver,
  PublicationActionOrderResolver,
} from './order.resolver';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => PlanModule),
    forwardRef(() => ContentModule),
    forwardRef(() => TelegramChannelModule),
    ClientsModule.register([
      PUBLICATION_ACTION_ORDER_SERVICE_CLIENT_OPTIONS,
      PAYMENT_AMOUNT_SERVICE_CLIENT_OPTIONS,
    ]),
  ],
  controllers: [],
  providers: [
    PublicationActionOrderResolver,
    PublicationActionOrderExecutionResolver,
    PublicationActionOrderService,
  ],
  exports: [
    PublicationActionOrderResolver,
    PublicationActionOrderExecutionResolver,
    PublicationActionOrderService,
  ],
})
export class PublicationActionOrderModule {}
