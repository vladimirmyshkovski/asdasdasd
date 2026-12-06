import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TelegramAuthController } from './auth.controller';
import {
  TELEGRAM_AUTH_SERVICE_NAME,
  TELEGRAM_PACKAGE_NAME,
} from '@proto/telegram/auth.pb';
import { TelegramAuthService } from './auth.service';
import { TelegramAuthResolver } from './auth.resolver';
import { AuthModule } from '@auth';
import { ORGANIZATION_SERVICE_CLIENT_OPTIONS } from '../../common/options/client.options';
import { join } from 'path';
import { TELEGRAM_LEGACY_AUTH_SERVICE_NAME } from '@proto/telegram/legacyauth.pb';
import { TelegramLegacyAuthService } from './legacyauth.service';
import { TelegramLegacyAuthResolver } from './legacyauth.resolver';
import { TelegramLegacyAuthController } from './legacyauth.controller';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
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
