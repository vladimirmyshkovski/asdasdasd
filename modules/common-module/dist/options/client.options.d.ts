import { Transport } from "@nestjs/microservices";
import { TELEGRAM_LEGACY_AUTH_SERVICE_NAME } from "@kvads/proto/target/telegram/legacyauth.pb";
import { TELEGRAM_AUTH_SERVICE_NAME } from "@kvads/proto/target/telegram/auth.pb";
import { TELEGRAM_APP_SERVICE_NAME } from "@kvads/proto/target/telegram/app.pb";
import { TELEGRAM_CHANNEL_SERVICE_NAME } from "@kvads/proto/target/telegram/channel.pb";
import { PAYMENT_EVM_INVOICE_SERVICE_NAME } from "@kvads/proto/target/payment/invoice/invoice.pb";
import { PAYMENT_PLAN_SERVICE_NAME } from "@kvads/proto/target/payment/plan/plan.pb";
import { PLAN_SERVICE_NAME } from "@kvads/proto/target/cms/plan.pb";
import { PUBLICATION_SERVICE_NAME } from "@kvads/proto/target/cms/publication/publication.pb";
import { CONTENT_SERVICE_NAME } from "@kvads/proto/target/cms/content/content.pb";
import { ACCOUNT_SERVICE_NAME } from "@kvads/proto/target/auth/account.pb";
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
export declare const options: {
    readonly [ACCOUNT_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: any;
            readonly protoPath: string;
            readonly url: "localhost:4001";
        };
    };
    readonly [ORGANIZATION_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: any;
            readonly protoPath: string;
            readonly url: "localhost:4001";
        };
    };
    readonly [TEAM_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: any;
            readonly protoPath: string;
            readonly url: "localhost:4001";
        };
    };
    readonly [MEMBER_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: any;
            readonly protoPath: string;
            readonly url: "localhost:4001";
        };
    };
    readonly [CUSTOM_ROLE_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: any;
            readonly protoPath: string;
            readonly url: "localhost:4001";
        };
    };
    readonly [INVITATION_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: any;
            readonly protoPath: string;
            readonly url: "localhost:4001";
        };
    };
    readonly [PLAN_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: any;
            readonly protoPath: string;
            readonly url: string;
        };
    };
    readonly [CONTENT_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly protoPath: string;
            readonly url: string;
            readonly package: any;
        };
    };
    readonly [PUBLICATION_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly protoPath: string;
            readonly url: string;
            readonly package: any;
        };
    };
    readonly [PUBLICATION_ACTION_ORDER_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly protoPath: string;
            readonly url: string;
            readonly package: any;
        };
    };
    readonly [TELEGRAM_AUTH_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4003";
            readonly package: any;
            readonly protoPath: string;
        };
    };
    readonly [TELEGRAM_LEGACY_AUTH_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4003";
            readonly package: any;
            readonly protoPath: string;
        };
    };
    readonly [TELEGRAM_APP_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4003";
            readonly package: any;
            readonly protoPath: string;
        };
    };
    readonly [TELEGRAM_BOT_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4003";
            readonly package: any;
            readonly protoPath: string;
        };
    };
    readonly [TELEGRAM_CHANNEL_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4003";
            readonly package: any;
            readonly protoPath: string;
        };
    };
    readonly [PAYMENT_EVM_INVOICE_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4004";
            readonly package: any;
            readonly protoPath: string;
        };
    };
    readonly [PAYMENT_PLAN_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4004";
            readonly package: any;
            readonly protoPath: string;
        };
    };
    readonly [PAYMENT_CURRENCY_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4004";
            readonly package: any;
            readonly protoPath: string;
        };
    };
    readonly [PAYMENT_AMOUNT_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4004";
            readonly package: any;
            readonly protoPath: string;
        };
    };
    readonly [PAYMENT_OPERATION_SERVICE_NAME]: {
        readonly name: any;
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4004";
            readonly package: any;
            readonly protoPath: string;
        };
    };
};
export declare const AUTH_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const ORGANIZATION_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const TEAM_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const MEMBER_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const CUSTOM_ROLE_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const INVITATION_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const PLAN_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const CONTENT_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const PUBLICATION_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const PUBLICATION_ACTION_ORDER_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const TELEGRAM_AUTH_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const TELEGRAM_LEGACY_AUTH_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const TELEGRAM_APP_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const PAYMENT_EVM_INVOICE_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const PAYMENT_PLAN_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const PAYMENT_CURRENCY_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const PAYMENT_AMOUNT_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
export declare const PAYMENT_OPERATION_SERVICE_CLIENT_OPTIONS: {
    readonly name: any;
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: any;
        readonly protoPath: string;
        readonly url: string;
    };
};
