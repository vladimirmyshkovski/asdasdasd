import { join } from 'path';
import {
  TELEGRAM_PACKAGE_NAME,
  TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
} from '@kvads/proto/dist/target/telegram/legacyauth.pb';
import { Transport } from '@nestjs/microservices';
import { TELEGRAM_AUTH_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/auth.pb';
import { TELEGRAM_APP_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/app.pb';
import { TELEGRAM_BOT_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/bot.pb';

export const options = {
  [TELEGRAM_AUTH_SERVICE_NAME]: {
    name: TELEGRAM_AUTH_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: TELEGRAM_PACKAGE_NAME,
      // protoPath: '@kvads/proto/src/source/proto/telegram/auth.proto',
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/telegram/auth.proto',
      ),
    },
  } as const,
  [TELEGRAM_LEGACY_AUTH_SERVICE_NAME]: {
    name: TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: TELEGRAM_PACKAGE_NAME,
      // protoPath: '@kvads/proto/src/source/proto/telegram/legacyauth.proto',
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/telegram/legacyauth.proto',
      ),
    },
  } as const,
  [TELEGRAM_APP_SERVICE_NAME]: {
    name: TELEGRAM_APP_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: TELEGRAM_PACKAGE_NAME,
      // protoPath: '@kvads/proto/src/source/proto/telegram/app.proto',
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/telegram/app.proto',
      ),
    },
  } as const,
  [TELEGRAM_BOT_SERVICE_NAME]: {
    name: TELEGRAM_BOT_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/telegram/bot.proto',
      ),
    },
  } as const,
} as const;

export const TELEGRAM_AUTH_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_AUTH_SERVICE_NAME];
export const TELEGRAM_LEGACY_AUTH_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_LEGACY_AUTH_SERVICE_NAME];
export const TELEGRAM_APP_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_APP_SERVICE_NAME];
export const TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_BOT_SERVICE_NAME];
