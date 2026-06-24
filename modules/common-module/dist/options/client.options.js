"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PAYMENT_OPERATION_SERVICE_CLIENT_OPTIONS = exports.PAYMENT_AMOUNT_SERVICE_CLIENT_OPTIONS = exports.PAYMENT_CURRENCY_SERVICE_CLIENT_OPTIONS = exports.PAYMENT_PLAN_SERVICE_CLIENT_OPTIONS = exports.PAYMENT_EVM_INVOICE_SERVICE_CLIENT_OPTIONS = exports.TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS = exports.TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS = exports.TELEGRAM_APP_SERVICE_CLIENT_OPTIONS = exports.TELEGRAM_LEGACY_AUTH_SERVICE_CLIENT_OPTIONS = exports.TELEGRAM_AUTH_SERVICE_CLIENT_OPTIONS = exports.PUBLICATION_ACTION_ORDER_SERVICE_CLIENT_OPTIONS = exports.PUBLICATION_SERVICE_CLIENT_OPTIONS = exports.CONTENT_SERVICE_CLIENT_OPTIONS = exports.PLAN_SERVICE_CLIENT_OPTIONS = exports.INVITATION_SERVICE_CLIENT_OPTIONS = exports.CUSTOM_ROLE_SERVICE_CLIENT_OPTIONS = exports.MEMBER_SERVICE_CLIENT_OPTIONS = exports.TEAM_SERVICE_CLIENT_OPTIONS = exports.ORGANIZATION_SERVICE_CLIENT_OPTIONS = exports.AUTH_SERVICE_CLIENT_OPTIONS = exports.options = void 0;
const path_1 = require("path");
const microservices_1 = require("@nestjs/microservices");
const legacyauth_pb_1 = require("@kvads/proto/src/target/telegram/legacyauth.pb");
const auth_pb_1 = require("@kvads/proto/src/target/telegram/auth.pb");
const app_pb_1 = require("@kvads/proto/src/target/telegram/app.pb");
const channel_pb_1 = require("@kvads/proto/src/target/telegram/channel.pb");
const invoice_pb_1 = require("@kvads/proto/src/target/payment/invoice/invoice.pb");
const plan_pb_1 = require("@kvads/proto/src/target/payment/plan/plan.pb");
const plan_pb_2 = require("@kvads/proto/src/target/cms/plan.pb");
const publication_pb_1 = require("@kvads/proto/src/target/cms/publication/publication.pb");
const content_pb_1 = require("@kvads/proto/src/target/cms/content/content.pb");
const account_pb_1 = require("@kvads/proto/src/target/auth/account.pb");
const organization_pb_1 = require("@kvads/proto/src/target/auth/organization.pb");
const team_pb_1 = require("@kvads/proto/src/target/auth/team.pb");
const member_pb_1 = require("@kvads/proto/src/target/auth/member.pb");
const customrole_pb_1 = require("@kvads/proto/src/target/auth/customrole.pb");
const invitation_pb_1 = require("@kvads/proto/src/target/auth/invitation.pb");
const order_pb_1 = require("@kvads/proto/src/target/cms/order/order.pb");
const currency_pb_1 = require("@kvads/proto/src/target/payment/currency/currency.pb");
const amount_pb_1 = require("@kvads/proto/src/target/payment/amount/amount.pb");
const operation_pb_1 = require("@kvads/proto/src/target/payment/operation/operation.pb");
const bot_pb_1 = require("@kvads/proto/src/target/telegram/bot.pb");
const baseProtoPath = (0, path_1.join)(__dirname, "../../node_modules/@kvads/proto/src/source/proto");
exports.options = {
    [account_pb_1.ACCOUNT_SERVICE_NAME]: {
        name: account_pb_1.ACCOUNT_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            package: account_pb_1.AUTH_PACKAGE_NAME,
            protoPath: baseProtoPath + "/auth/account.proto",
            url: "localhost:4001",
        },
    },
    [organization_pb_1.ORGANIZATION_SERVICE_NAME]: {
        name: organization_pb_1.ORGANIZATION_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            package: account_pb_1.AUTH_PACKAGE_NAME,
            protoPath: baseProtoPath + "/auth/organization.proto",
            url: "localhost:4001",
        },
    },
    [team_pb_1.TEAM_SERVICE_NAME]: {
        name: team_pb_1.TEAM_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            package: account_pb_1.AUTH_PACKAGE_NAME,
            protoPath: baseProtoPath + "/auth/team.proto",
            url: "localhost:4001",
        },
    },
    [member_pb_1.MEMBER_SERVICE_NAME]: {
        name: member_pb_1.MEMBER_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            package: account_pb_1.AUTH_PACKAGE_NAME,
            protoPath: baseProtoPath + "/auth/member.proto",
            url: "localhost:4001",
        },
    },
    [customrole_pb_1.CUSTOM_ROLE_SERVICE_NAME]: {
        name: customrole_pb_1.CUSTOM_ROLE_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            package: account_pb_1.AUTH_PACKAGE_NAME,
            protoPath: baseProtoPath + "/auth/customrole.proto",
            url: "localhost:4001",
        },
    },
    [invitation_pb_1.INVITATION_SERVICE_NAME]: {
        name: invitation_pb_1.INVITATION_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            package: account_pb_1.AUTH_PACKAGE_NAME,
            protoPath: baseProtoPath + "/auth/invitation.proto",
            url: "localhost:4001",
        },
    },
    [plan_pb_2.PLAN_SERVICE_NAME]: {
        name: plan_pb_2.PLAN_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            package: publication_pb_1.CMS_PACKAGE_NAME,
            protoPath: baseProtoPath + "/cms/plan.proto",
            url: process.env.CMS_SERVICE_URL || "localhost:4002",
        },
    },
    [content_pb_1.CONTENT_SERVICE_NAME]: {
        name: content_pb_1.CONTENT_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            protoPath: baseProtoPath + "/cms/content.proto",
            url: process.env.CMS_SERVICE_URL || "localhost:4002",
            package: publication_pb_1.CMS_PACKAGE_NAME,
        },
    },
    [publication_pb_1.PUBLICATION_SERVICE_NAME]: {
        name: publication_pb_1.PUBLICATION_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            protoPath: baseProtoPath + "/cms/publication.proto",
            url: process.env.CMS_SERVICE_URL || "localhost:4002",
            package: publication_pb_1.CMS_PACKAGE_NAME,
        },
    },
    [order_pb_1.PUBLICATION_ACTION_ORDER_SERVICE_NAME]: {
        name: order_pb_1.PUBLICATION_ACTION_ORDER_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            protoPath: baseProtoPath + "/cms/order.proto",
            url: process.env.CMS_SERVICE_URL || "localhost:4002",
            package: publication_pb_1.CMS_PACKAGE_NAME,
        },
    },
    [auth_pb_1.TELEGRAM_AUTH_SERVICE_NAME]: {
        name: auth_pb_1.TELEGRAM_AUTH_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            url: "localhost:4003",
            package: legacyauth_pb_1.TELEGRAM_PACKAGE_NAME,
            protoPath: baseProtoPath + "/telegram/auth.proto",
        },
    },
    [legacyauth_pb_1.TELEGRAM_LEGACY_AUTH_SERVICE_NAME]: {
        name: legacyauth_pb_1.TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            url: "localhost:4003",
            package: legacyauth_pb_1.TELEGRAM_PACKAGE_NAME,
            protoPath: baseProtoPath + "/telegram/legacyauth.proto",
        },
    },
    [app_pb_1.TELEGRAM_APP_SERVICE_NAME]: {
        name: app_pb_1.TELEGRAM_APP_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            url: "localhost:4003",
            package: legacyauth_pb_1.TELEGRAM_PACKAGE_NAME,
            protoPath: baseProtoPath + "/telegram/app.proto",
        },
    },
    [bot_pb_1.TELEGRAM_BOT_SERVICE_NAME]: {
        name: bot_pb_1.TELEGRAM_BOT_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            url: "localhost:4003",
            package: legacyauth_pb_1.TELEGRAM_PACKAGE_NAME,
            protoPath: baseProtoPath + "/telegram/bot.proto",
        },
    },
    [channel_pb_1.TELEGRAM_CHANNEL_SERVICE_NAME]: {
        name: channel_pb_1.TELEGRAM_CHANNEL_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            url: "localhost:4003",
            package: legacyauth_pb_1.TELEGRAM_PACKAGE_NAME,
            protoPath: baseProtoPath + "/telegram/channel.proto",
        },
    },
    [invoice_pb_1.PAYMENT_EVM_INVOICE_SERVICE_NAME]: {
        name: invoice_pb_1.PAYMENT_EVM_INVOICE_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            url: "localhost:4004",
            package: invoice_pb_1.PAYMENT_PACKAGE_NAME,
            protoPath: baseProtoPath + "/payment/invoice.proto",
        },
    },
    [plan_pb_1.PAYMENT_PLAN_SERVICE_NAME]: {
        name: plan_pb_1.PAYMENT_PLAN_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            url: "localhost:4004",
            package: invoice_pb_1.PAYMENT_PACKAGE_NAME,
            protoPath: baseProtoPath + "/payment/plan.proto",
        },
    },
    [currency_pb_1.PAYMENT_CURRENCY_SERVICE_NAME]: {
        name: currency_pb_1.PAYMENT_CURRENCY_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            url: "localhost:4004",
            package: invoice_pb_1.PAYMENT_PACKAGE_NAME,
            protoPath: baseProtoPath + "/payment/currency.proto",
        },
    },
    [amount_pb_1.PAYMENT_AMOUNT_SERVICE_NAME]: {
        name: amount_pb_1.PAYMENT_AMOUNT_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            url: "localhost:4004",
            package: invoice_pb_1.PAYMENT_PACKAGE_NAME,
            protoPath: baseProtoPath + "/payment/amount.proto",
        },
    },
    [operation_pb_1.PAYMENT_OPERATION_SERVICE_NAME]: {
        name: operation_pb_1.PAYMENT_OPERATION_SERVICE_NAME,
        transport: microservices_1.Transport.GRPC,
        options: {
            url: "localhost:4004",
            package: invoice_pb_1.PAYMENT_PACKAGE_NAME,
            protoPath: baseProtoPath + "/payment/operation.proto",
        },
    },
};
exports.AUTH_SERVICE_CLIENT_OPTIONS = exports.options[account_pb_1.ACCOUNT_SERVICE_NAME];
exports.ORGANIZATION_SERVICE_CLIENT_OPTIONS = exports.options[organization_pb_1.ORGANIZATION_SERVICE_NAME];
exports.TEAM_SERVICE_CLIENT_OPTIONS = exports.options[team_pb_1.TEAM_SERVICE_NAME];
exports.MEMBER_SERVICE_CLIENT_OPTIONS = exports.options[member_pb_1.MEMBER_SERVICE_NAME];
exports.CUSTOM_ROLE_SERVICE_CLIENT_OPTIONS = exports.options[customrole_pb_1.CUSTOM_ROLE_SERVICE_NAME];
exports.INVITATION_SERVICE_CLIENT_OPTIONS = exports.options[invitation_pb_1.INVITATION_SERVICE_NAME];
exports.PLAN_SERVICE_CLIENT_OPTIONS = exports.options[plan_pb_2.PLAN_SERVICE_NAME];
exports.CONTENT_SERVICE_CLIENT_OPTIONS = exports.options[content_pb_1.CONTENT_SERVICE_NAME];
exports.PUBLICATION_SERVICE_CLIENT_OPTIONS = exports.options[publication_pb_1.PUBLICATION_SERVICE_NAME];
exports.PUBLICATION_ACTION_ORDER_SERVICE_CLIENT_OPTIONS = exports.options[order_pb_1.PUBLICATION_ACTION_ORDER_SERVICE_NAME];
exports.TELEGRAM_AUTH_SERVICE_CLIENT_OPTIONS = exports.options[auth_pb_1.TELEGRAM_AUTH_SERVICE_NAME];
exports.TELEGRAM_LEGACY_AUTH_SERVICE_CLIENT_OPTIONS = exports.options[legacyauth_pb_1.TELEGRAM_LEGACY_AUTH_SERVICE_NAME];
exports.TELEGRAM_APP_SERVICE_CLIENT_OPTIONS = exports.options[app_pb_1.TELEGRAM_APP_SERVICE_NAME];
exports.TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS = exports.options[bot_pb_1.TELEGRAM_BOT_SERVICE_NAME];
exports.TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS = exports.options[channel_pb_1.TELEGRAM_CHANNEL_SERVICE_NAME];
exports.PAYMENT_EVM_INVOICE_SERVICE_CLIENT_OPTIONS = exports.options[invoice_pb_1.PAYMENT_EVM_INVOICE_SERVICE_NAME];
exports.PAYMENT_PLAN_SERVICE_CLIENT_OPTIONS = exports.options[plan_pb_1.PAYMENT_PLAN_SERVICE_NAME];
exports.PAYMENT_CURRENCY_SERVICE_CLIENT_OPTIONS = exports.options[currency_pb_1.PAYMENT_CURRENCY_SERVICE_NAME];
exports.PAYMENT_AMOUNT_SERVICE_CLIENT_OPTIONS = exports.options[amount_pb_1.PAYMENT_AMOUNT_SERVICE_NAME];
exports.PAYMENT_OPERATION_SERVICE_CLIENT_OPTIONS = exports.options[operation_pb_1.PAYMENT_OPERATION_SERVICE_NAME];
