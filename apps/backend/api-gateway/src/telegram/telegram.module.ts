import { Module } from '@nestjs/common';
import { TelegramAppModule } from './app';
import { TelegramAuthModule } from './auth';
import { TelegramBotModule } from './bot';
import { TelegramChannelModule } from './channel';

@Module({
  imports: [
    TelegramAppModule,
    TelegramAuthModule,
    TelegramBotModule,
    TelegramChannelModule,
  ],
})
export class TelegramModule {}
