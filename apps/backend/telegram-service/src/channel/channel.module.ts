import { Module } from '@nestjs/common';
import { TelegramChannelController } from './channel.controller';
import { EdgeDBModule } from 'modules/edgedb-module/dist';
import { edgedbClient } from './clients';
import { TelegramChannelService } from './channel.service';
import { TelegramChannelDatabaseProvider } from './provider/db.provider';

@Module({
  imports: [EdgeDBModule.register(edgedbClient)],
  controllers: [TelegramChannelController],
  providers: [TelegramChannelService, TelegramChannelDatabaseProvider],
  exports: [TelegramChannelService, TelegramChannelDatabaseProvider],
})
export class TelegramChannelModule {}
