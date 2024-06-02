import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TELEGRAM_SERVICE_NAME } from './telegram.pb';
import { getGRPCOptions } from '../common';
import {
  TelegramAppModule,
  TelegramAppResolver,
  TelegramAppService,
} from './app';
import {
  TelegramChannelModel,
  TelegramChannelResolver,
  TelegramChannelService,
} from './channel';

@Module({
  imports: [
    /*
    ClientsModule.register([
      {
        name: TELEGRAM_SERVICE_NAME,
        transport: Transport.GRPC,
        options: getGRPCOptions(
          TELEGRAM_SERVICE_NAME,
          '../../../proto/telegram/',
        ),
      },
    ]),
    */
    // TelegramAppModule,
    // TelegramChannelModel,
    TelegramModule,
  ],
  /*
  providers: [
    TelegramAppService,
    TelegramChannelService,
    TelegramAppResolver,
    TelegramChannelResolver,
  ],
  exports: [
    TelegramAppService,
    TelegramChannelService,
    TelegramAppResolver,
    TelegramChannelResolver,
  ],
  */
})
export class TelegramModule {}
