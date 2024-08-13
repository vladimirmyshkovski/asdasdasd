import { forwardRef, Module } from '@nestjs/common';
import { TelegramChannelController } from './channel.controller';
import { EdgeDBModule } from 'modules/edgedb-module/dist';
import { edgedbClient } from './clients';
import { TelegramChannelService } from './channel.service';
import { TelegramChannelDatabaseProvider } from './provider/db.provider';
import {
  TelegramAppDatabaseProvider,
  TelegramAppModule,
  TelegramAppService,
} from '../app';
import { TelegramClientProvider } from '../common/provider/client.provider';
import { TelegramChannelClientProvider } from './provider/client.provider';
import { TelegramChannelClientParser } from './parser';
import { TelegramPostService } from '../post';

@Module({
  imports: [
    EdgeDBModule.register(edgedbClient),
    forwardRef(() => TelegramAppModule),
  ],
  controllers: [TelegramChannelController],
  providers: [
    TelegramChannelService,
    TelegramChannelDatabaseProvider,
    //TelegramAppService,
    // TelegramAppDatabaseProvider,
    // TelegramPostService,
    TelegramClientProvider,
    TelegramChannelClientProvider,
    TelegramChannelClientParser,
  ],
  exports: [
    TelegramChannelService,
    TelegramChannelDatabaseProvider,
    //TelegramAppService,
    // TelegramAppDatabaseProvider,
    // TelegramPostService,
    // TelegramClientProvider,
    //TelegramChannelClientProvider,
    //TelegramChannelClientParser,
  ],
})
export class TelegramChannelModule {}
