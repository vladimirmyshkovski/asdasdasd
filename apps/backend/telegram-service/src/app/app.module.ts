import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import {
  TelegramAppDatabaseProvider,
  TelegramClientProvider,
  TelegramLegacyAppAuthenticationProvider,
} from './provider';
import { TelegramAppClientParser } from './parser';
import { TelegramAppService } from './app.service';
import { TelegramAppController } from './app.controller';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { edgedbClient } from './client';
import { MinioClientModule } from '@kvads/minio-client-module';
import { TelegramChannelService } from '../channel/channel.service';
import { TelegramChannelDatabaseProvider } from '../channel/provider/db.provider';
import { TelegramPostService } from '../post';
import { TelegramPostDatabaseProvider } from '../post/provider';

@Module({
  imports: [
    MinioClientModule,
    BullModule.registerQueue({
      name: 'telegram:auth',
    }),
    EdgeDBModule.register(edgedbClient),
  ],
  providers: [
    ConfigService,
    TelegramAppService,
    TelegramChannelDatabaseProvider,
    TelegramChannelService,
    TelegramAppDatabaseProvider,
    TelegramClientProvider,
    TelegramAppClientParser,
    TelegramLegacyAppAuthenticationProvider,
    TelegramPostService,
    TelegramPostDatabaseProvider,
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
