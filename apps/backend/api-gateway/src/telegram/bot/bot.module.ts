import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TelegramBotService } from './bot.service';
import { TELEGRAM_PACKAGE_NAME, TELEGRAM_BOT_SERVICE_NAME } from './bot.pb';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: TELEGRAM_BOT_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: TELEGRAM_PACKAGE_NAME,
          protoPath: '../../../../proto/telegram/bot.proto',
          url: 'localhost:4002',
        },
      },
    ]),
  ],
  providers: [TelegramBotService],
  exports: [TelegramBotService],
})
export class TelegramBotModule {}
