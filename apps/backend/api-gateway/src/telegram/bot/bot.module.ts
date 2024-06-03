import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TelegramBotService } from './bot.service';
import { TELEGRAM_BOT_SERVICE_NAME, TELEGRAM_PACKAGE_NAME } from './bot.pb';
import { AuthModule } from '../../auth';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([
      {
        name: TELEGRAM_BOT_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: TELEGRAM_PACKAGE_NAME,
          protoPath: '../../../proto/telegram/bot.proto',
          url: 'localhost:4002',
        },
      },
    ]),
  ],
  providers: [TelegramBotService],
  exports: [TelegramBotService],
})
export class TelegramBotModule {}
