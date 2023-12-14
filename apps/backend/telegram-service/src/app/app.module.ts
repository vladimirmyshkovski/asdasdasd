import { join } from 'path';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { TelegramAppAuthenticationProcessor } from './processors';
import {
  TelegramAppDatabaseProvider,
  TelegramAppClientProvider,
  TelegramAppClientAuthProvider,
} from './providers';
import { TelegramAppClientParser } from './parsers';
import { TelegramAppService } from './app.service';
import { TELEGRAM_PACKAGE_NAME, TELEGRAM_APP_SERVICE_NAME } from './app.pb';
import { TelegramAppController } from './app.controller';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { edgedbClient } from './clients';

@Module({
  imports: [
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
    TelegramAppClientAuthProvider,
    TelegramAppAuthenticationProcessor,
    TelegramAppDatabaseProvider,
    TelegramAppClientProvider,
    TelegramAppClientParser,
  ],
  exports: [
    TelegramAppService,
    TelegramAppClientAuthProvider,
    TelegramAppAuthenticationProcessor,
    TelegramAppDatabaseProvider,
    TelegramAppClientProvider,
    TelegramAppClientParser,
  ],
  controllers: [TelegramAppController],
})
export class TelegramAppModule {}
