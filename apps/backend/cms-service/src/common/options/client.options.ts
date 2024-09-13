import { join } from 'path';
import { Transport } from '@nestjs/microservices';
import {
  CONTENT_SERVICE_NAME,
  CMS_PACKAGE_NAME,
} from '@kvads/proto/dist/target/cms/content/content.pb';
import { PUBLICATION_SERVICE_NAME } from '@kvads/proto/dist/target/cms/publication/publication.pb';
import { PLAN_SERVICE_NAME } from '@kvads/proto/dist/target/cms/plan.pb';
import {
  TELEGRAM_PACKAGE_NAME,
  TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
} from '@kvads/proto/dist/target/telegram/legacyauth.pb';
import { TELEGRAM_AUTH_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/auth.pb';
import { TELEGRAM_APP_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/app.pb';
import { TELEGRAM_POST_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/post.pb';
import { TELEGRAM_CHANNEL_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/channel.pb';
import {
  PAYMENT_AMOUNT_SERVICE_NAME,
  PAYMENT_PACKAGE_NAME,
} from '@kvads/proto/dist/target/payment/amount/amount.pb';
import { PAYMENT_CURRENCY_SERVICE_NAME } from '@kvads/proto/dist/target/payment/currency/currency.pb';
import { PAYMENT_OPERATION_SERVICE_NAME } from '@kvads/proto/dist/target/payment/operation/operation.pb';

export const options = {
  [TELEGRAM_AUTH_SERVICE_NAME]: {
    name: TELEGRAM_AUTH_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/telegram/auth.proto',
      ),
      url: 'localhost:4003',
    },
  } as const,
  [TELEGRAM_LEGACY_AUTH_SERVICE_NAME]: {
    name: TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/telegram/legacyauth.proto',
      ),
      url: 'localhost:4003',
    },
  } as const,
  [TELEGRAM_APP_SERVICE_NAME]: {
    name: TELEGRAM_APP_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/telegram/app.proto',
      ),
      url: 'localhost:4003',
    },
  } as const,
  [TELEGRAM_CHANNEL_SERVICE_NAME]: {
    name: TELEGRAM_CHANNEL_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/telegram/channel.proto',
      ),
      url: 'localhost:4003',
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
      url: 'localhost:4003',
    },
  } as const,
  [CONTENT_SERVICE_NAME]: {
    name: CONTENT_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: CMS_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/cms/content.proto',
      ),
      url: 'localhost:4002',
    },
  } as const,
  [PLAN_SERVICE_NAME]: {
    name: PLAN_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: CMS_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/cms/plan.proto',
      ),
      url: 'localhost:4002',
    },
  } as const,
  [PUBLICATION_SERVICE_NAME]: {
    name: PLAN_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: CMS_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/cms/publbication.proto',
      ),
      url: 'localhost:4002',
    },
  } as const,
  [PAYMENT_AMOUNT_SERVICE_NAME]: {
    name: PAYMENT_AMOUNT_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: PAYMENT_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/payment/amount.proto',
      ),
      url: 'localhost:4004',
    },
  } as const,
  [PAYMENT_CURRENCY_SERVICE_NAME]: {
    name: PAYMENT_CURRENCY_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: PAYMENT_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/payment/currency.proto',
      ),
      url: 'localhost:4004',
    },
  } as const,
  [PAYMENT_OPERATION_SERVICE_NAME]: {
    name: PAYMENT_OPERATION_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: PAYMENT_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/payment/operation.proto',
      ),
      url: 'localhost:4004',
    },
  } as const,
} as const;

export const CONTENT_SERVICE_CLIENT_OPTIONS = options[CONTENT_SERVICE_NAME];
export const PLAN_SERVICE_CLIENT_OPTIONS = options[PLAN_SERVICE_NAME];
export const PUBLICATION_SERVICE_CLIENT_OPTIONS =
  options[PUBLICATION_SERVICE_NAME];
export const TELEGRAM_AUTH_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_AUTH_SERVICE_NAME];
export const TELEGRAM_LEGACY_AUTH_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_LEGACY_AUTH_SERVICE_NAME];
export const TELEGRAM_APP_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_APP_SERVICE_NAME];
export const TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_CHANNEL_SERVICE_NAME];
export const TELEGRAM_POST_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_POST_SERVICE_NAME];
export const PAYMENT_AMOUNT_SERVICE_CLIENT_OPTIONS =
  options[PAYMENT_AMOUNT_SERVICE_NAME];
export const PAYMENT_CURRENCY_SERVICE_CLIENT_OPTIONS =
  options[PAYMENT_CURRENCY_SERVICE_NAME];
export const PAYMENT_OPERATION_SERVICE_CLIENT_OPTIONS =
  options[PAYMENT_OPERATION_SERVICE_NAME];
