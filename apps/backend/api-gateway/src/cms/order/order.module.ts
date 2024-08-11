import { ClientsModule } from '@nestjs/microservices';
import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../../auth';
import { PublicationActionOrderService } from './order.service';
import { PlanModule } from '../plan';
import { PUBLICATION_SERVICE_CLIENT_OPTIONS } from '../../common';
import { ContentModule } from '../content';
import { TelegramChannelModule } from '../../telegram';

@Module({
  imports: [
    forwardRef(() => PlanModule),
    forwardRef(() => ContentModule),
    forwardRef(() => TelegramChannelModule),
    AuthModule,
    ClientsModule.register([PUBLICATION_SERVICE_CLIENT_OPTIONS]),
  ],
  controllers: [],
  providers: [PublicationActionOrderService],
  exports: [PublicationActionOrderService],
})
export class PublicationActionOrderModule {}
