import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TelegramBotService } from './bot.service';
import { AuthModule } from '../../auth';
import { TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS } from '../..//common';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS]),
  ],
  providers: [TelegramBotService],
  exports: [TelegramBotService],
})
export class TelegramBotModule {}
