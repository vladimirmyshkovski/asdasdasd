import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { TelegramAuthController } from './auth.controller';
import { TelegramAuthService } from './auth.service';
import { TelegramAuthenticationConsumer } from './consumer';
import { TelegramAuthenticationClientProvider } from './provider';
import { edgedbClient } from './clients';
import { TelegramAppClientParser, TelegramAppDatabaseProvider } from '../app';
import { EdgeDBModule } from '@kvads/edgedb-module/dist';
import { TelegramLegacyAuthService } from './legacyauth.service';
import { TelegramLegacyAuthController } from './legacyauth.controller';
import { ClientsModule } from '@nestjs/microservices';
import {
  TELEGRAM_LEGACY_AUTH_SERVICE_CLIENT_OPTIONS,
  TELEGRAM_AUTH_SERVICE_CLIENT_OPTIONS,
} from '../common/options';

@Module({
  imports: [
    EdgeDBModule.register(edgedbClient),

    ClientsModule.register([
      TELEGRAM_AUTH_SERVICE_CLIENT_OPTIONS,
      TELEGRAM_LEGACY_AUTH_SERVICE_CLIENT_OPTIONS,
    ]),

    BullModule.registerQueue({
      name: 'telegram:auth',
    }),
  ],
  providers: [
    TelegramAuthService,
    TelegramLegacyAuthService,
    TelegramAuthenticationClientProvider,
    TelegramAuthenticationConsumer,

    TelegramAppDatabaseProvider,
    TelegramAppClientParser,
  ],
  exports: [],
  controllers: [TelegramAuthController, TelegramLegacyAuthController],
})
export class TelegramAuthModule {}
