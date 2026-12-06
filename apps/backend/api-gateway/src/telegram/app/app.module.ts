import { Module, forwardRef } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { TelegramAppController } from './app.controller';
import { TelegramProxyController } from './telegram-proxy.controller';
import { TelegramAppService } from './app.service';
import { TelegramAppResolver } from './app.resolver';
import { TelegramChannelModule } from '../channel';
import { AuthModule } from '@auth';
import {
  TELEGRAM_APP_SERVICE_CLIENT_OPTIONS,
  TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS,
} from '@kvads/common-module';
import { ORGANIZATION_SERVICE_CLIENT_OPTIONS } from '../../common/options/client.options';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([
      TELEGRAM_APP_SERVICE_CLIENT_OPTIONS,
      TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS,
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
    ]),
    forwardRef(() => TelegramChannelModule),
  ],
  providers: [TelegramAppService, TelegramAppResolver],
  exports: [TelegramAppService, TelegramAppResolver],
  controllers: [TelegramAppController, TelegramProxyController],
})
export class TelegramAppModule {}
