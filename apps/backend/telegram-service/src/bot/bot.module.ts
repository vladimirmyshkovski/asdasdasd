import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { GelModule } from '@kvads/gel-module';
import { gelClient } from './clients';
import { TelegramBotService } from './bot.service';
import { TelegramBotController } from './bot.controller';
import {
  TelegramBotClientProvider,
  TelegramBotDatabaseProvider,
} from './providers';
import { TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS } from '../common';

@Module({
  imports: [
    GelModule.register(gelClient),
    ClientsModule.register([TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS]),
  ],
  controllers: [TelegramBotController],
  providers: [
    TelegramBotDatabaseProvider,
    TelegramBotClientProvider,
    TelegramBotService,
  ],
  exports: [
    TelegramBotDatabaseProvider,
    TelegramBotClientProvider,
    TelegramBotService,
  ],
})
export class TelegramBotModule {}
