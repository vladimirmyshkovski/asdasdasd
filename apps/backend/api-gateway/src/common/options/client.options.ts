import { join } from 'path';
import { Transport } from '@nestjs/microservices';
import {
  TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
  TELEGRAM_PACKAGE_NAME,
} from '@kvads/proto/dist/target/telegram/legacyauth.pb';
import { TELEGRAM_AUTH_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/auth.pb';
import { TELEGRAM_APP_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/app.pb';
import { TELEGRAM_CHANNEL_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/channel.pb';
import {
  PAYMENT_EVM_INVOICE_SERVICE_NAME,
  PAYMENT_PACKAGE_NAME,
} from '@kvads/proto/dist/target/payment/invoice/invoice.pb';
import { PAYMENT_PLAN_SERVICE_NAME } from '@kvads/proto/dist/target/payment/plan/plan.pb';
import { PLAN_SERVICE_NAME } from '@kvads/proto/dist/target/cms/plan.pb';
import {
  CMS_PACKAGE_NAME,
  PUBLICATION_SERVICE_NAME,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';
import { CONTENT_SERVICE_NAME } from '@kvads/proto/dist/target/cms/content/content.pb';
import { AUTH_PACKAGE_NAME, AUTH_SERVICE_NAME } from '../../auth/auth.pb';
import { PUBLICATION_ACTION_ORDER_SERVICE_NAME } from '@kvads/proto/dist/target/cms/order/order.pb';
import { PAYMENT_CURRENCY_SERVICE_NAME } from '@kvads/proto/dist/target/payment/currency/currency.pb';
import { PAYMENT_AMOUNT_SERVICE_NAME } from '@kvads/proto/dist/target/payment/amount/amount.pb';
import { PAYMENT_OPERATION_SERVICE_NAME } from '@kvads/proto/dist/target/payment/operation/operation.pb';
import { TELEGRAM_BOT_SERVICE_NAME } from '@kvads/proto/dist/target/telegram/bot.pb';

const baseProtoPath = join(
  __dirname,
  '../../../node_modules/@kvads/proto/src/source/proto',
);

export const options = {
  [AUTH_SERVICE_NAME]: {
    name: AUTH_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      package: AUTH_PACKAGE_NAME,
      protoPath: baseProtoPath + '/auth/auth.proto',
      url: 'localhost:4001',
    },
  } as const,
  [PLAN_SERVICE_NAME]: {
    name: PLAN_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      package: CMS_PACKAGE_NAME,
      protoPath: baseProtoPath + '/cms/plan.proto',
      url: 'localhost:4002',
    },
  } as const,
  [CONTENT_SERVICE_NAME]: {
    name: CONTENT_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      protoPath: baseProtoPath + '/cms/content.proto',
      url: 'localhost:4002',
      package: CMS_PACKAGE_NAME,
    },
  } as const,
  [PUBLICATION_SERVICE_NAME]: {
    name: PUBLICATION_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      protoPath: baseProtoPath + '/cms/publication.proto',
      url: 'localhost:4002',
      package: CMS_PACKAGE_NAME,
    },
  } as const,
  [PUBLICATION_ACTION_ORDER_SERVICE_NAME]: {
    name: PUBLICATION_ACTION_ORDER_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      protoPath: baseProtoPath + '/cms/order.proto',
      url: 'localhost:4002',
      package: CMS_PACKAGE_NAME,
    },
  } as const,
  [TELEGRAM_AUTH_SERVICE_NAME]: {
    name: TELEGRAM_AUTH_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: 'localhost:4003',
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: baseProtoPath + '/telegram/auth.proto',
    },
  } as const,
  [TELEGRAM_LEGACY_AUTH_SERVICE_NAME]: {
    name: TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: 'localhost:4003',
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: baseProtoPath + '/telegram/legacyauth.proto',
    },
  } as const,
  [TELEGRAM_APP_SERVICE_NAME]: {
    name: TELEGRAM_APP_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: 'localhost:4003',
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: baseProtoPath + '/telegram/app.proto',
    },
  } as const,
  [TELEGRAM_BOT_SERVICE_NAME]: {
    name: TELEGRAM_BOT_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: 'localhost:4003',
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: baseProtoPath + '/telegram/bot.proto',
    },
  } as const,
  [TELEGRAM_CHANNEL_SERVICE_NAME]: {
    name: TELEGRAM_CHANNEL_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: 'localhost:4003',
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: baseProtoPath + '/telegram/channel.proto',
    },
  } as const,
  [PAYMENT_EVM_INVOICE_SERVICE_NAME]: {
    name: PAYMENT_EVM_INVOICE_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: 'localhost:4004',
      package: PAYMENT_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/payment/invoice.proto',
      ),
    },
  } as const,
  [PAYMENT_PLAN_SERVICE_NAME]: {
    name: PAYMENT_PLAN_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: 'localhost:4004',
      package: PAYMENT_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/payment/plan.proto',
      ),
    },
  } as const,
  [PAYMENT_CURRENCY_SERVICE_NAME]: {
    name: PAYMENT_CURRENCY_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: 'localhost:4004',
      package: PAYMENT_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/payment/currency.proto',
      ),
    },
  } as const,
  [PAYMENT_AMOUNT_SERVICE_NAME]: {
    name: PAYMENT_AMOUNT_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: 'localhost:4004',
      package: PAYMENT_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/payment/amount.proto',
      ),
    },
  } as const,
  [PAYMENT_OPERATION_SERVICE_NAME]: {
    name: PAYMENT_OPERATION_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: 'localhost:4004',
      package: PAYMENT_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../../../node_modules/@kvads/proto/src/source/proto/payment/operation.proto',
      ),
    },
  } as const,
} as const;

export const AUTH_SERVICE_CLIENT_OPTIONS = options[AUTH_SERVICE_NAME];
export const PLAN_SERVICE_CLIENT_OPTIONS = options[PLAN_SERVICE_NAME];
export const CONTENT_SERVICE_CLIENT_OPTIONS = options[CONTENT_SERVICE_NAME];
export const PUBLICATION_SERVICE_CLIENT_OPTIONS =
  options[PUBLICATION_SERVICE_NAME];
export const PUBLICATION_ACTION_ORDER_SERVICE_CLIENT_OPTIONS =
  options[PUBLICATION_ACTION_ORDER_SERVICE_NAME];
export const TELEGRAM_AUTH_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_AUTH_SERVICE_NAME];
export const TELEGRAM_LEGACY_AUTH_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_LEGACY_AUTH_SERVICE_NAME];
export const TELEGRAM_APP_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_APP_SERVICE_NAME];
export const TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_BOT_SERVICE_NAME];
export const TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS =
  options[TELEGRAM_CHANNEL_SERVICE_NAME];
export const PAYMENT_EVM_INVOICE_SERVICE_CLIENT_OPTIONS =
  options[PAYMENT_EVM_INVOICE_SERVICE_NAME];
export const PAYMENT_PLAN_SERVICE_CLIENT_OPTIONS =
  options[PAYMENT_PLAN_SERVICE_NAME];
export const PAYMENT_CURRENCY_SERVICE_CLIENT_OPTIONS =
  options[PAYMENT_CURRENCY_SERVICE_NAME];
export const PAYMENT_AMOUNT_SERVICE_CLIENT_OPTIONS =
  options[PAYMENT_AMOUNT_SERVICE_NAME];
export const PAYMENT_OPERATION_SERVICE_CLIENT_OPTIONS =
  options[PAYMENT_OPERATION_SERVICE_NAME];
