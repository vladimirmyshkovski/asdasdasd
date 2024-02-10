import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { TelegramAuthController } from './auth.controller';
import { TelegramAuthService } from './auth.service';
import { TelegramAuthenticationConsumer } from './processors';
import { TelegramAuthenticationClientProvider } from './providers';
import { edgedbClient } from './clients';
import { TelegramAppClientParser, TelegramAppDatabaseProvider } from '../app';
import { EdgeDBModule } from '@kvads/edgedb-module/dist';

@Module({
  imports: [
    EdgeDBModule.register(edgedbClient),
    BullModule.registerQueue({
      name: 'telegram:auth',
    }),
  ],
  providers: [
    TelegramAuthService,
    TelegramAuthenticationClientProvider,
    TelegramAuthenticationConsumer,

    TelegramAppDatabaseProvider,
    TelegramAppClientParser,
  ],
  exports: [],
  controllers: [TelegramAuthController],
})
export class TelegramAuthModule {}
