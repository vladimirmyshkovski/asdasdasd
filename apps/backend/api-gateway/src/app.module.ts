import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import {
  AuthModule,
  TelegramModule,
  PublicationModule,
  HealthModule,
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
