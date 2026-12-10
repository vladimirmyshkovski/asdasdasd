import { forwardRef, Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { MinioClientModule } from '@kvads/minio-client-module';

import { TelegramAppModule } from '../app';
import { CommonModule } from '../common/common.module';
import { TelegramPostModule } from '../post';

import { TelegramChannelController } from './channel.controller';
import { TelegramChannelHelper } from './channel.helper';
import { TelegramChannelService } from './channel.service';
import { gelClient } from './clients';
import { TelegramChannelClientParser } from './parser';
import {
  TelegramChannelClientProvider,
  TelegramChannelDatabaseProvider,
} from './provider';
import {
  BaseTelegramChannelService,
  ChannelTelegramChannelService,
  MessageTelegramChannelService,
  PostTelegramChannelService,
  ReactionTelegramChannelService,
  ProxyTelegramChannelService,
  FileTelegramChannelService,
} from './service';

@Module({
  imports: [
    MinioClientModule,
    GelModule.register(gelClient),
    CommonModule,
    forwardRef(() => TelegramAppModule),
    forwardRef(() => TelegramPostModule),
  ],
  controllers: [TelegramChannelController],
  providers: [
    BaseTelegramChannelService,
    FileTelegramChannelService,
    MessageTelegramChannelService,
    PostTelegramChannelService,
    ChannelTelegramChannelService,
    ReactionTelegramChannelService,
    TelegramChannelHelper,
    TelegramChannelService,
    TelegramChannelDatabaseProvider,
    TelegramChannelClientProvider,
    TelegramChannelClientParser,
    ProxyTelegramChannelService,
  ],
  exports: [
    TelegramChannelService,
    TelegramChannelDatabaseProvider,
    TelegramChannelClientProvider,
  ],
})
export class TelegramChannelModule {}
