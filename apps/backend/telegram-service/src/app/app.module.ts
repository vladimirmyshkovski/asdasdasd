import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import {
  TelegramAppDatabaseProvider,
  TelegramAppClientProvider,
  TelegramLegacyAppAuthenticationProvider,
} from './provider';
import { TelegramAppClientParser } from './parser';
import { TelegramAppService } from './app.service';
import { TelegramAppController } from './app.controller';
import { GelModule } from '@kvads/gel-module';
import { gelClient } from './client';
import { TelegramChannelClientProvider } from '../channel/provider/client.provider';
import { TelegramChannelClientParser } from '../channel/parser';
import { TelegramClientProvider } from '../common/provider/client.provider';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'telegram:auth',
    }),
    GelModule.register(gelClient),
  ],
  providers: [
    ConfigService,
    TelegramAppService,
    TelegramAppDatabaseProvider,
    TelegramAppClientProvider,
    TelegramAppClientParser,
    TelegramLegacyAppAuthenticationProvider,
    TelegramClientProvider,
  ],
  exports: [
    TelegramAppService,
    TelegramAppDatabaseProvider,
    TelegramClientProvider,
    TelegramAppClientParser,
    TelegramLegacyAppAuthenticationProvider,
  ],
  controllers: [TelegramAppController],
})
export class TelegramAppModule {}
