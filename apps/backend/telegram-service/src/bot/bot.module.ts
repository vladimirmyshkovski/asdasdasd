import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { edgedbClient } from './clients';
import { TelegramBotService } from './bot.service';
import {
  TelegramBotClientProvider,
  TelegramBotDatabaseProvider,
} from './providers';
import { TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS } from '../common';

@Module({
  imports: [
    EdgeDBModule.register(edgedbClient),
    ClientsModule.register([TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS]),
  ],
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
