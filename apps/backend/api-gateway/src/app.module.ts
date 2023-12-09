import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import {
  AuthModule,
  HealthModule,
  PublicationModule,
  TelegramModule,
  config,
} from './';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    HealthModule,
    AuthModule,
    TelegramModule,
    PublicationModule,
  ],
})
export class AppModule {}
