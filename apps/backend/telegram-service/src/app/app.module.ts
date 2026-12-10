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
import { CommonModule } from '../common/common.module';
import { AuditLogModule } from '../audit-log';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'telegram:auth',
    }),
    GelModule.register(gelClient),
    AuditLogModule,
    CommonModule,
  ],
  providers: [
    ConfigService,
    TelegramAppService,
    TelegramAppDatabaseProvider,
    TelegramAppClientProvider,
    TelegramAppClientParser,
    TelegramLegacyAppAuthenticationProvider,
  ],
  exports: [
    TelegramAppService,
    TelegramAppDatabaseProvider,
    TelegramAppClientParser,
    TelegramLegacyAppAuthenticationProvider,
  ],
  controllers: [TelegramAppController],
})
export class TelegramAppModule {}
