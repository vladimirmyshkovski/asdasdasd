import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { config } from './common';
import { TelegramAppModule } from './app';
import { TelegramAuthModule } from './auth';
import { TelegramBotModule } from './bot';
import { TelegramChannelModule } from './channel';
import { TelegramPostModule } from './post';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  providers: [],
  imports: [
    ScheduleModule.forRoot(),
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
    TelegramPostModule,
  ],
  exports: [],
})
export class AppModule {}
