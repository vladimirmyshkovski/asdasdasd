import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { TelegramAuthController } from './auth.controller';
import { TelegramAuthService } from './auth.service';
import { TelegramAuthenticationConsumer } from './consumer';
import { TelegramAuthenticationClientProvider } from './provider';
import { gelClient } from './clients';
import { TelegramAppClientParser, TelegramAppDatabaseProvider } from '../app';
import { GelModule } from '@kvads/gel-module';
import { TelegramLegacyAuthService } from './legacyauth.service';
import { TelegramLegacyAuthController } from './legacyauth.controller';
import { ClientsModule } from '@nestjs/microservices';
import {
  TELEGRAM_LEGACY_AUTH_SERVICE_CLIENT_OPTIONS,
  TELEGRAM_AUTH_SERVICE_CLIENT_OPTIONS,
} from '../common/options';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [
    GelModule.register(gelClient),

    ClientsModule.register([
      TELEGRAM_AUTH_SERVICE_CLIENT_OPTIONS,
      TELEGRAM_LEGACY_AUTH_SERVICE_CLIENT_OPTIONS,
    ]),

    BullModule.registerQueue({
      name: 'telegram:auth',
    }),

    // TelegramAppDatabaseProvider (объявлен в этом модуле) инжектит
    // TelegramClientProvider — без CommonModule Nest не соберёт граф.
    CommonModule,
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
