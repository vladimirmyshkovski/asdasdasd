import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { config } from './common';
import { TelegramModule } from './telegram';
import { TelegramAppModule } from './app';
import { TelegramBotModule } from './bot/bot.module';

@Module({
  providers: [],
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    TelegramModule,
    TelegramAppModule,
    TelegramBotModule,
  ],
  exports: [],
})
export class AppModule {}
