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
import { TelegramChannelClientProvider } from './provider/client.provider';
import { TelegramChannelDatabaseProvider } from './provider/db.provider';
import { BaseTelegramChannelService } from './service';
import { ChannelTelegramChannelService } from './service/channel.service';
import { MessageTelegramChannelService } from './service/message.service';
import { PostTelegramChannelService } from './service/post.service';
import { ReactionTelegramChannelService } from './service/reaction.service';
import { ProxyTelegramChannelService } from './service/proxy.service';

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
