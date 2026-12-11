import { join } from 'path';
import {
  TELEGRAM_PACKAGE_NAME,
  TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
} from '@kvads/proto/target/telegram/legacyauth.pb';
import { Transport } from '@nestjs/microservices';
import { TELEGRAM_AUTH_SERVICE_NAME } from '@kvads/proto/target/telegram/auth.pb';
import { TELEGRAM_APP_SERVICE_NAME } from '@kvads/proto/target/telegram/app.pb';
import { TELEGRAM_BOT_SERVICE_NAME } from '@kvads/proto/target/telegram/bot.pb';
import { TELEGRAM_POST_SERVICE_NAME } from '@kvads/proto/target/telegram/post.pb';
import {
  CMS_PACKAGE_NAME,
  PUBLICATION_SERVICE_NAME,
} from '@kvads/proto/target/cms/publication/publication.pb';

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
      url: process.env.TELEGRAM_SERVICE_URL ?? 'localhost:4003',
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
      url: process.env.TELEGRAM_SERVICE_URL ?? 'localhost:4003',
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
      url: process.env.TELEGRAM_SERVICE_URL ?? 'localhost:4003',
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
      url: process.env.TELEGRAM_SERVICE_URL ?? 'localhost:4003',
    },
  } as const,
  [TELEGRAM_POST_SERVICE_NAME]: {
    name: TELEGRAM_POST_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/telegram/post.proto',
      ),
      url: process.env.TELEGRAM_SERVICE_URL ?? 'localhost:4003',
    },
  } as const,
  [PUBLICATION_SERVICE_NAME]: {
    name: PUBLICATION_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: CMS_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/cms/publication.proto',
      ),
      url: process.env.CMS_SERVICE_URL ?? 'localhost:4002',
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
export const TELEGRAM_POST_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_POST_SERVICE_NAME];
export const PUBLICATION_SERVICE_CLIENT_OPTIONS =
  options[PUBLICATION_SERVICE_NAME];
