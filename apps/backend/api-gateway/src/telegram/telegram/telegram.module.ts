import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TELEGRAM_SERVICE_NAME } from './telegram.pb';
import { getGRPCOptions } from '../../common';
import { TelegramService } from './telegram.service';

@Module({
  imports: [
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
  ],
  providers: [TelegramService],
  exports: [TelegramService],
})
export class TelegramModule {}
