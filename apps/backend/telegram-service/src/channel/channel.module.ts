import { forwardRef, Module } from '@nestjs/common';
import { EdgeDBModule } from 'modules/edgedb-module/dist';
import { MinioClientModule } from 'modules/minio-client-module/dist';

import { TelegramAppModule } from '../app';
import { TelegramClientProvider } from '../common/provider/client.provider';
import { TelegramPostModule } from '../post';

import { TelegramChannelController } from './channel.controller';
import { TelegramChannelHelper } from './channel.helper';
import { TelegramChannelService } from './channel.service';
import { edgedbClient } from './clients';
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
    EdgeDBModule.register(edgedbClient),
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
    TelegramClientProvider,
    TelegramChannelClientProvider,
    TelegramChannelClientParser,
    ProxyTelegramChannelService,
  ],
  exports: [TelegramChannelService, TelegramChannelDatabaseProvider],
})
export class TelegramChannelModule {}
