import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TelegramAuthController } from './auth.controller';
import {
  TELEGRAM_AUTH_SERVICE_NAME,
  TELEGRAM_PACKAGE_NAME,
} from '@kvads/proto/dist/target/telegram/auth.pb';
import { TelegramAuthService } from './auth.service';
import { TelegramAuthResolver } from './auth.resolver';
import { TelegramChannelModule } from '../channel';
import { AuthModule } from '../../auth';
import { join } from 'path';
import { TELEGRAM_LEGACY_AUTH_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/legacyauth.pb';
import { TelegramLegacyAuthService } from './legacyauth.service';
import { TelegramLegacyAuthResolver } from './legacyauth.resolver';
import { TelegramLegacyAuthController } from './legacyauth.controller';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([
      {
        name: TELEGRAM_AUTH_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: TELEGRAM_PACKAGE_NAME,
          protoPath: join(
            __dirname,
            '../../../node_modules/@kvads/proto/src/source/proto/telegram/auth.proto',
          ),
          url: 'localhost:4003',
        },
      },
      {
        name: TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: TELEGRAM_PACKAGE_NAME,
          protoPath: join(
            __dirname,
            '../../../node_modules/@kvads/proto/src/source/proto/telegram/legacyauth.proto',
          ),
          url: 'localhost:4003',
        },
      },
    ]),
    TelegramChannelModule,
  ],
  providers: [
    TelegramAuthService,
    TelegramAuthResolver,
    TelegramLegacyAuthService,
    TelegramLegacyAuthResolver,
  ],
  exports: [
    TelegramAuthService,
    TelegramAuthResolver,
    TelegramLegacyAuthService,
    TelegramLegacyAuthResolver,
  ],
  controllers: [TelegramAuthController, TelegramLegacyAuthController],
})
export class TelegramAuthModule {}
