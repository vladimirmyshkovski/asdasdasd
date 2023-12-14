import { Module } from '@nestjs/common';
import { TelegramAppModule } from '../app';
import { TelegramBotModule } from '../bot';

@Module({
  imports: [TelegramAppModule, TelegramBotModule],
})
export class TelegramModule {}
