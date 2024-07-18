import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { edgedbClient } from './clients';
import { TelegramBotService } from './bot.service';
import {
  TelegramBotClientProvider,
  TelegramBotDatabaseProvider,
} from './providers';
import {
  TELEGRAM_PACKAGE_NAME,
  TELEGRAM_BOT_SERVICE_NAME,
} from '@kvads/proto/dist/target/telegram/bot.pb';

@Module({
  imports: [
    EdgeDBModule.register(edgedbClient),
    ClientsModule.register([
      {
        name: TELEGRAM_BOT_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: TELEGRAM_PACKAGE_NAME,
          protoPath: join(__dirname, '../../../../../proto/telegram/bot.proto'),
        },
      },
    ]),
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
