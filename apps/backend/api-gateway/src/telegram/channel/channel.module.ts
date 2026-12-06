import { Module, forwardRef } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { TelegramChannelService } from './channel.service';
import { TelegramChannelController } from './channel.controller';
import { TelegramChannelResolver } from './channel.resolver';
import { AuthModule } from '@auth';
import {
  PLAN_SERVICE_CLIENT_OPTIONS,
  TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS,
} from '@kvads/common-module';
import { ORGANIZATION_SERVICE_CLIENT_OPTIONS } from '../../common/options/client.options';
import { TelegramAppModule } from '../app';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([
      PLAN_SERVICE_CLIENT_OPTIONS,
      TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS,
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
    ]),
    forwardRef(() => TelegramAppModule),
  ],
  controllers: [TelegramChannelController],
  providers: [TelegramChannelService, TelegramChannelResolver],
  exports: [TelegramChannelService, TelegramChannelResolver],
})
export class TelegramChannelModule {}
