import { join } from 'path';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import {
  TelegramAppDatabaseProvider,
  TelegramClientProvider,
  TelegramLegacyAppAuthenticationProvider,
} from './provider';
import { TelegramAppClientParser } from './parser';
import { TelegramAppService } from './app.service';
import { TELEGRAM_PACKAGE_NAME, TELEGRAM_APP_SERVICE_NAME } from './app.pb';
import { TelegramAppController } from './app.controller';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { edgedbClient } from './client';
import { MinioClientModule } from '@kvads/minio-client-module';
import { TelegramChannelService } from '../channel/channel.service';
import { TelegramChannelDatabaseProvider } from '../channel/provider/db.provider';
import { TelegramPostService } from '../post';
import { TelegramPostDatabaseProvider } from '../post/provider';

@Module({
  imports: [
    MinioClientModule,
    ClientsModule.register([
      {
        name: TELEGRAM_APP_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: TELEGRAM_PACKAGE_NAME,
          protoPath: join(__dirname, '../../../../../proto/telegram/app.proto'),
        },
      },
    ]),
    BullModule.forRoot({
      redis: {
        host: '127.0.0.1',
        port: 6379,
        password: 'topsecret',
      },
    }),
    BullModule.registerQueue({
      name: 'telegram:auth',
    }),
    EdgeDBModule.register(edgedbClient),
  ],
  providers: [
    ConfigService,
    TelegramAppService,
    TelegramChannelDatabaseProvider,
    TelegramChannelService,
    TelegramAppDatabaseProvider,
    TelegramClientProvider,
    TelegramAppClientParser,
    TelegramLegacyAppAuthenticationProvider,
    TelegramPostService,
    TelegramPostDatabaseProvider,
  ],
  exports: [
    TelegramAppService,
    TelegramAppDatabaseProvider,
    TelegramClientProvider,
    TelegramAppClientParser,
    TelegramLegacyAppAuthenticationProvider,
  ],
  controllers: [TelegramAppController],
})
export class TelegramAppModule {}
