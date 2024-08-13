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
import { EdgeDBModule } from '@kvads/edgedb-module';
import { edgedbClient } from './client';
import { MinioClientModule } from '@kvads/minio-client-module';
import { TelegramChannelService } from '../channel/channel.service';
import { TelegramChannelDatabaseProvider } from '../channel/provider/db.provider';
import { TelegramPostService } from '../post';
import { TelegramPostDatabaseProvider } from '../post/provider';
import { TelegramChannelClientProvider } from '../channel/provider/client.provider';
import { TelegramChannelClientParser } from '../channel/parser';
import { TelegramClientProvider } from '../common/provider/client.provider';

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
    TelegramAppClientProvider,
    TelegramAppClientParser,
    TelegramLegacyAppAuthenticationProvider,
    TelegramPostService,
    TelegramPostDatabaseProvider,
    TelegramChannelClientProvider,
    TelegramChannelClientParser,
    TelegramClientProvider,
  ],
  exports: [
    TelegramAppService,
    TelegramAppDatabaseProvider,
    TelegramClientProvider,
    TelegramAppClientParser,
    TelegramLegacyAppAuthenticationProvider,
    TelegramChannelClientProvider,
    TelegramChannelClientParser,
  ],
  controllers: [TelegramAppController],
})
export class TelegramAppModule {}
