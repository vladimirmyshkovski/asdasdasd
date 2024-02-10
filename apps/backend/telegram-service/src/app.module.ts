import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { config } from './common';
import { TelegramAppModule } from './app';
import { TelegramBotModule } from './bot';
import { TelegramChannelModule } from './channel';
import { TelegramAuthModule } from './auth';
import { BullModule } from '@nestjs/bull';

@Module({
  providers: [],
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    BullModule.forRoot({
      redis: {
        host: 'localhost',
        port: 6379,
      },
    }),
    TelegramAppModule,
    TelegramAuthModule,
    TelegramBotModule,
    TelegramChannelModule,
  ],
  exports: [],
})
export class AppModule {}
