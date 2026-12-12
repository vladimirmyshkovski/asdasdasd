import { join } from "path";
import { Transport } from "@nestjs/microservices";
import {
  TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
  TELEGRAM_PACKAGE_NAME,
} from "@kvads/proto/target/telegram/legacyauth.pb";
import { TELEGRAM_AUTH_SERVICE_NAME } from "@kvads/proto/target/telegram/auth.pb";
import { TELEGRAM_APP_SERVICE_NAME } from "@kvads/proto/target/telegram/app.pb";
import { TELEGRAM_CHANNEL_SERVICE_NAME } from "@kvads/proto/target/telegram/channel.pb";
import {
  PAYMENT_EVM_INVOICE_SERVICE_NAME,
  PAYMENT_PACKAGE_NAME,
} from "@kvads/proto/target/payment/invoice/invoice.pb";
import { PAYMENT_PLAN_SERVICE_NAME } from "@kvads/proto/target/payment/plan/plan.pb";
import { PLAN_SERVICE_NAME } from "@kvads/proto/target/cms/plan.pb";
import {
  CMS_PACKAGE_NAME,
  PUBLICATION_SERVICE_NAME,
} from "@kvads/proto/target/cms/publication/publication.pb";
import { CONTENT_SERVICE_NAME } from "@kvads/proto/target/cms/content/content.pb";
import {
  AUTH_PACKAGE_NAME,
  ACCOUNT_SERVICE_NAME,
} from "@kvads/proto/target/auth/account.pb";
import { ORGANIZATION_SERVICE_NAME } from "@kvads/proto/target/auth/organization.pb";
import { TEAM_SERVICE_NAME } from "@kvads/proto/target/auth/team.pb";
import { MEMBER_SERVICE_NAME } from "@kvads/proto/target/auth/member.pb";
import { CUSTOM_ROLE_SERVICE_NAME } from "@kvads/proto/target/auth/customrole.pb";
import { INVITATION_SERVICE_NAME } from "@kvads/proto/target/auth/invitation.pb";
import { PUBLICATION_ACTION_ORDER_SERVICE_NAME } from "@kvads/proto/target/cms/order/order.pb";
import { PAYMENT_CURRENCY_SERVICE_NAME } from "@kvads/proto/target/payment/currency/currency.pb";
import { PAYMENT_AMOUNT_SERVICE_NAME } from "@kvads/proto/target/payment/amount/amount.pb";
import { PAYMENT_OPERATION_SERVICE_NAME } from "@kvads/proto/target/payment/operation/operation.pb";
import { TELEGRAM_BOT_SERVICE_NAME } from "@kvads/proto/target/telegram/bot.pb";
import { resolveGrpcClientCredentials } from "../grpc/tls";

const baseProtoPath = join(
  __dirname,
  "../../node_modules/@kvads/proto/src/source/proto",
);

// The internal auth/cms hops carry mTLS when GRPC_TLS_ENABLED=true
// (required in production); other services stay plaintext for now.
const tlsCredentials = resolveGrpcClientCredentials();
const tlsOptions = tlsCredentials ? { credentials: tlsCredentials } : {};

export const options = {
  [ACCOUNT_SERVICE_NAME]: {
    name: ACCOUNT_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      package: AUTH_PACKAGE_NAME,
      protoPath: baseProtoPath + "/auth/account.proto",
      url: process.env.AUTH_SERVICE_URL || "localhost:4001",
      ...tlsOptions,
    },
  } as const,
  [ORGANIZATION_SERVICE_NAME]: {
    name: ORGANIZATION_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      package: AUTH_PACKAGE_NAME,
      protoPath: baseProtoPath + "/auth/organization.proto",
      url: process.env.AUTH_SERVICE_URL || "localhost:4001",
      ...tlsOptions,
    },
  } as const,
  [TEAM_SERVICE_NAME]: {
    name: TEAM_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      package: AUTH_PACKAGE_NAME,
      protoPath: baseProtoPath + "/auth/team.proto",
      url: process.env.AUTH_SERVICE_URL || "localhost:4001",
      ...tlsOptions,
    },
  } as const,
  [MEMBER_SERVICE_NAME]: {
    name: MEMBER_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      package: AUTH_PACKAGE_NAME,
      protoPath: baseProtoPath + "/auth/member.proto",
      url: process.env.AUTH_SERVICE_URL || "localhost:4001",
      ...tlsOptions,
    },
  } as const,
  [CUSTOM_ROLE_SERVICE_NAME]: {
    name: CUSTOM_ROLE_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      package: AUTH_PACKAGE_NAME,
      protoPath: baseProtoPath + "/auth/customrole.proto",
      url: process.env.AUTH_SERVICE_URL || "localhost:4001",
      ...tlsOptions,
    },
  } as const,
  [INVITATION_SERVICE_NAME]: {
    name: INVITATION_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      package: AUTH_PACKAGE_NAME,
      protoPath: baseProtoPath + "/auth/invitation.proto",
      url: process.env.AUTH_SERVICE_URL || "localhost:4001",
      ...tlsOptions,
    },
  } as const,
  [PLAN_SERVICE_NAME]: {
    name: PLAN_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      package: CMS_PACKAGE_NAME,
      protoPath: baseProtoPath + "/cms/plan.proto",
      url: process.env.CMS_SERVICE_URL || "localhost:4002",
      ...tlsOptions,
    },
  } as const,
  [CONTENT_SERVICE_NAME]: {
    name: CONTENT_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      protoPath: baseProtoPath + "/cms/content.proto",
      url: process.env.CMS_SERVICE_URL || "localhost:4002",
      ...tlsOptions,
      package: CMS_PACKAGE_NAME,
    },
  } as const,
  [PUBLICATION_SERVICE_NAME]: {
    name: PUBLICATION_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      protoPath: baseProtoPath + "/cms/publication.proto",
      url: process.env.CMS_SERVICE_URL || "localhost:4002",
      ...tlsOptions,
      package: CMS_PACKAGE_NAME,
    },
  } as const,
  [PUBLICATION_ACTION_ORDER_SERVICE_NAME]: {
    name: PUBLICATION_ACTION_ORDER_SERVICE_NAME,
    transport: Transport.GRPC,
    options: {
      protoPath: baseProtoPath + "/cms/order.proto",
      url: process.env.CMS_SERVICE_URL || "localhost:4002",
      ...tlsOptions,
      package: CMS_PACKAGE_NAME,
    },
  } as const,
  [TELEGRAM_AUTH_SERVICE_NAME]: {
    name: TELEGRAM_AUTH_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: process.env.TELEGRAM_SERVICE_URL ?? "localhost:4003",
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: baseProtoPath + "/telegram/auth.proto",
    },
  } as const,
  [TELEGRAM_LEGACY_AUTH_SERVICE_NAME]: {
    name: TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: process.env.TELEGRAM_SERVICE_URL ?? "localhost:4003",
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: baseProtoPath + "/telegram/legacyauth.proto",
    },
  } as const,
  [TELEGRAM_APP_SERVICE_NAME]: {
    name: TELEGRAM_APP_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: process.env.TELEGRAM_SERVICE_URL ?? "localhost:4003",
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: baseProtoPath + "/telegram/app.proto",
    },
  } as const,
  [TELEGRAM_BOT_SERVICE_NAME]: {
    name: TELEGRAM_BOT_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: process.env.TELEGRAM_SERVICE_URL ?? "localhost:4003",
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: baseProtoPath + "/telegram/bot.proto",
    },
  } as const,
  [TELEGRAM_CHANNEL_SERVICE_NAME]: {
    name: TELEGRAM_CHANNEL_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: process.env.TELEGRAM_SERVICE_URL ?? "localhost:4003",
      package: TELEGRAM_PACKAGE_NAME,
      protoPath: baseProtoPath + "/telegram/channel.proto",
    },
  } as const,
  [PAYMENT_EVM_INVOICE_SERVICE_NAME]: {
    name: PAYMENT_EVM_INVOICE_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: "localhost:4004",
      package: PAYMENT_PACKAGE_NAME,
      protoPath: baseProtoPath + "/payment/invoice.proto",
    },
  } as const,
  [PAYMENT_PLAN_SERVICE_NAME]: {
    name: PAYMENT_PLAN_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: "localhost:4004",
      package: PAYMENT_PACKAGE_NAME,
      protoPath: baseProtoPath + "/payment/plan.proto",
    },
  } as const,
  [PAYMENT_CURRENCY_SERVICE_NAME]: {
    name: PAYMENT_CURRENCY_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: "localhost:4004",
      package: PAYMENT_PACKAGE_NAME,
      protoPath: baseProtoPath + "/payment/currency.proto",
    },
  } as const,
  [PAYMENT_AMOUNT_SERVICE_NAME]: {
    name: PAYMENT_AMOUNT_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: "localhost:4004",
      package: PAYMENT_PACKAGE_NAME,
      protoPath: baseProtoPath + "/payment/amount.proto",
    },
  } as const,
  [PAYMENT_OPERATION_SERVICE_NAME]: {
    name: PAYMENT_OPERATION_SERVICE_NAME,
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      url: "localhost:4004",
      package: PAYMENT_PACKAGE_NAME,
      protoPath: baseProtoPath + "/payment/operation.proto",
    },
  } as const,
} as const;

export const AUTH_SERVICE_CLIENT_OPTIONS = options[ACCOUNT_SERVICE_NAME];
export const ORGANIZATION_SERVICE_CLIENT_OPTIONS =
  options[ORGANIZATION_SERVICE_NAME];
export const TEAM_SERVICE_CLIENT_OPTIONS = options[TEAM_SERVICE_NAME];
export const MEMBER_SERVICE_CLIENT_OPTIONS = options[MEMBER_SERVICE_NAME];
export const CUSTOM_ROLE_SERVICE_CLIENT_OPTIONS =
  options[CUSTOM_ROLE_SERVICE_NAME];
export const INVITATION_SERVICE_CLIENT_OPTIONS =
  options[INVITATION_SERVICE_NAME];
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
