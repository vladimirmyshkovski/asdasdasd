import { join } from 'path';
import {
  TELEGRAM_PACKAGE_NAME,
  TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
} from '@kvads/proto/dist/target/telegram/legacyauth.pb';
import { Transport } from '@nestjs/microservices';
import { TELEGRAM_AUTH_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/auth.pb';
import { TELEGRAM_APP_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/app.pb';
import { TELEGRAM_CHANNEL_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/channel.pb';
import { PLAN_SERVICE_NAME } from '@kvads/proto/dist/target/cms/plan.pb';
import {
  CMS_PACKAGE_NAME,
  PUBLICATION_SERVICE_NAME,
} from '@kvads/proto/dist/target/cms/publication.pb';
import { CONTENT_SERVICE_NAME } from '@kvads/proto/dist/target/cms/content.pb';

export const options = {
  [TELEGRAM_AUTH_SERVICE_NAME]: {
    name: TELEGRAM_AUTH_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: 'localhost:4003',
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
      url: 'localhost:4003',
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
      url: 'localhost:4003',
      package: TELEGRAM_PACKAGE_NAME,
      // protoPath: '@kvads/proto/src/source/proto/telegram/app.proto',
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/telegram/app.proto',
      ),
    },
  } as const,
  [TELEGRAM_CHANNEL_SERVICE_NAME]: {
    name: TELEGRAM_CHANNEL_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: 'localhost:4003',
      package: TELEGRAM_PACKAGE_NAME,
      // protoPath: '@kvads/proto/src/source/proto/telegram/app.proto',
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/telegram/channel.proto',
      ),
    },
  } as const,
  [PLAN_SERVICE_NAME]: {
    name: PLAN_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      package: CMS_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/cms/plan.proto',
      ),
      url: 'localhost:4002',
    },
  } as const,
  [CONTENT_SERVICE_NAME]: {
    name: CONTENT_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/cms/content.proto',
      ),
      url: 'localhost:4002',
      package: CMS_PACKAGE_NAME,
    },
  } as const,
  [PUBLICATION_SERVICE_NAME]: {
    name: PUBLICATION_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/cms/publication.proto',
      ),
      url: 'localhost:4002',
      package: CMS_PACKAGE_NAME,
    },
  } as const,
} as const;

export const TELEGRAM_AUTH_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_AUTH_SERVICE_NAME];
export const TELEGRAM_LEGACY_AUTH_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_LEGACY_AUTH_SERVICE_NAME];
export const TELEGRAM_APP_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_APP_SERVICE_NAME];
export const TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_CHANNEL_SERVICE_NAME];
export const PLAN_SERVICE_CLIENT_OPTIONS = options[PLAN_SERVICE_NAME];
export const CONTENT_SERVICE_CLIENT_OPTIONS = options[CONTENT_SERVICE_NAME];
export const PUBLICATION_SERVICE_CLIENT_OPTIONS =
  options[PUBLICATION_SERVICE_NAME];
