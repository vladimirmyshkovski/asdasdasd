import { Transport } from "@nestjs/microservices";
export declare const options: {
    readonly AccountService: {
        readonly name: "AccountService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: "auth";
            readonly protoPath: string;
            readonly url: "localhost:4001";
        };
    };
    readonly OrganizationService: {
        readonly name: "OrganizationService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: "auth";
            readonly protoPath: string;
            readonly url: "localhost:4001";
        };
    };
    readonly TeamService: {
        readonly name: "TeamService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: "auth";
            readonly protoPath: string;
            readonly url: "localhost:4001";
        };
    };
    readonly MemberService: {
        readonly name: "MemberService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: "auth";
            readonly protoPath: string;
            readonly url: "localhost:4001";
        };
    };
    readonly CustomRoleService: {
        readonly name: "CustomRoleService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: "auth";
            readonly protoPath: string;
            readonly url: "localhost:4001";
        };
    };
    readonly InvitationService: {
        readonly name: "InvitationService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: "auth";
            readonly protoPath: string;
            readonly url: "localhost:4001";
        };
    };
    readonly PlanService: {
        readonly name: "PlanService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly package: "cms";
            readonly protoPath: string;
            readonly url: "localhost:4002";
        };
    };
    readonly ContentService: {
        readonly name: "ContentService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly protoPath: string;
            readonly url: "localhost:4002";
            readonly package: "cms";
        };
    };
    readonly PublicationService: {
        readonly name: "PublicationService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly protoPath: string;
            readonly url: "localhost:4002";
            readonly package: "cms";
        };
    };
    readonly PublicationActionOrderService: {
        readonly name: "PublicationActionOrderService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly protoPath: string;
            readonly url: "localhost:4002";
            readonly package: "cms";
        };
    };
    readonly TelegramAuthService: {
        readonly name: "TelegramAuthService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4003";
            readonly package: "telegram";
            readonly protoPath: string;
        };
    };
    readonly TelegramLegacyAuthService: {
        readonly name: "TelegramLegacyAuthService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4003";
            readonly package: "telegram";
            readonly protoPath: string;
        };
    };
    readonly TelegramAppService: {
        readonly name: "TelegramAppService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4003";
            readonly package: "telegram";
            readonly protoPath: string;
        };
    };
    readonly TelegramBotService: {
        readonly name: "TelegramBotService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4003";
            readonly package: "telegram";
            readonly protoPath: string;
        };
    };
    readonly TelegramChannelService: {
        readonly name: "TelegramChannelService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4003";
            readonly package: "telegram";
            readonly protoPath: string;
        };
    };
    readonly PaymentEvmInvoiceService: {
        readonly name: "PaymentEvmInvoiceService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4004";
            readonly package: "payment";
            readonly protoPath: string;
        };
    };
    readonly PaymentPlanService: {
        readonly name: "PaymentPlanService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4004";
            readonly package: "payment";
            readonly protoPath: string;
        };
    };
    readonly PaymentCurrencyService: {
        readonly name: "PaymentCurrencyService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4004";
            readonly package: "payment";
            readonly protoPath: string;
        };
    };
    readonly PaymentAmountService: {
        readonly name: "PaymentAmountService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4004";
            readonly package: "payment";
            readonly protoPath: string;
        };
    };
    readonly PaymentOperationService: {
        readonly name: "PaymentOperationService";
        readonly transport: Transport.GRPC;
        readonly options: {
            readonly url: "localhost:4004";
            readonly package: "payment";
            readonly protoPath: string;
        };
    };
};
export declare const AUTH_SERVICE_CLIENT_OPTIONS: {
    readonly name: "AccountService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: "auth";
        readonly protoPath: string;
        readonly url: "localhost:4001";
    };
};
export declare const ORGANIZATION_SERVICE_CLIENT_OPTIONS: {
    readonly name: "OrganizationService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: "auth";
        readonly protoPath: string;
        readonly url: "localhost:4001";
    };
};
export declare const TEAM_SERVICE_CLIENT_OPTIONS: {
    readonly name: "TeamService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: "auth";
        readonly protoPath: string;
        readonly url: "localhost:4001";
    };
};
export declare const MEMBER_SERVICE_CLIENT_OPTIONS: {
    readonly name: "MemberService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: "auth";
        readonly protoPath: string;
        readonly url: "localhost:4001";
    };
};
export declare const CUSTOM_ROLE_SERVICE_CLIENT_OPTIONS: {
    readonly name: "CustomRoleService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: "auth";
        readonly protoPath: string;
        readonly url: "localhost:4001";
    };
};
export declare const INVITATION_SERVICE_CLIENT_OPTIONS: {
    readonly name: "InvitationService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: "auth";
        readonly protoPath: string;
        readonly url: "localhost:4001";
    };
};
export declare const PLAN_SERVICE_CLIENT_OPTIONS: {
    readonly name: "PlanService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly package: "cms";
        readonly protoPath: string;
        readonly url: "localhost:4002";
    };
};
export declare const CONTENT_SERVICE_CLIENT_OPTIONS: {
    readonly name: "ContentService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly protoPath: string;
        readonly url: "localhost:4002";
        readonly package: "cms";
    };
};
export declare const PUBLICATION_SERVICE_CLIENT_OPTIONS: {
    readonly name: "PublicationService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly protoPath: string;
        readonly url: "localhost:4002";
        readonly package: "cms";
    };
};
export declare const PUBLICATION_ACTION_ORDER_SERVICE_CLIENT_OPTIONS: {
    readonly name: "PublicationActionOrderService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly protoPath: string;
        readonly url: "localhost:4002";
        readonly package: "cms";
    };
};
export declare const TELEGRAM_AUTH_SERVICE_CLIENT_OPTIONS: {
    readonly name: "TelegramAuthService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly url: "localhost:4003";
        readonly package: "telegram";
        readonly protoPath: string;
    };
};
export declare const TELEGRAM_LEGACY_AUTH_SERVICE_CLIENT_OPTIONS: {
    readonly name: "TelegramLegacyAuthService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly url: "localhost:4003";
        readonly package: "telegram";
        readonly protoPath: string;
    };
};
export declare const TELEGRAM_APP_SERVICE_CLIENT_OPTIONS: {
    readonly name: "TelegramAppService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly url: "localhost:4003";
        readonly package: "telegram";
        readonly protoPath: string;
    };
};
export declare const TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS: {
    readonly name: "TelegramBotService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly url: "localhost:4003";
        readonly package: "telegram";
        readonly protoPath: string;
    };
};
export declare const TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS: {
    readonly name: "TelegramChannelService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly url: "localhost:4003";
        readonly package: "telegram";
        readonly protoPath: string;
    };
};
export declare const PAYMENT_EVM_INVOICE_SERVICE_CLIENT_OPTIONS: {
    readonly name: "PaymentEvmInvoiceService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly url: "localhost:4004";
        readonly package: "payment";
        readonly protoPath: string;
    };
};
export declare const PAYMENT_PLAN_SERVICE_CLIENT_OPTIONS: {
    readonly name: "PaymentPlanService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly url: "localhost:4004";
        readonly package: "payment";
        readonly protoPath: string;
    };
};
export declare const PAYMENT_CURRENCY_SERVICE_CLIENT_OPTIONS: {
    readonly name: "PaymentCurrencyService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly url: "localhost:4004";
        readonly package: "payment";
        readonly protoPath: string;
    };
};
export declare const PAYMENT_AMOUNT_SERVICE_CLIENT_OPTIONS: {
    readonly name: "PaymentAmountService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly url: "localhost:4004";
        readonly package: "payment";
        readonly protoPath: string;
    };
};
export declare const PAYMENT_OPERATION_SERVICE_CLIENT_OPTIONS: {
    readonly name: "PaymentOperationService";
    readonly transport: Transport.GRPC;
    readonly options: {
        readonly url: "localhost:4004";
        readonly package: "payment";
        readonly protoPath: string;
    };
};
