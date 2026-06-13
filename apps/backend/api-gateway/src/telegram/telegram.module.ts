import { Module } from '@nestjs/common';
import { TelegramAppModule } from './app';
import { TelegramBotModule } from './bot';
import { TelegramChannelModule } from './channel';

@Module({
  imports: [TelegramAppModule, TelegramBotModule, TelegramChannelModule],
})
export class TelegramModule {}
