import type { QueryGetTelegramAppByIdArgs } from '../../../../__generated__/graphql';
export declare const getTelegramAppById: (variables: QueryGetTelegramAppByIdArgs, options: {
    token: string;
    withAdminedPublicChannels?: boolean;
    withChannels?: boolean;
}) => Promise<{
    __typename?: "TelegramAppModel" | undefined;
    id: string;
    apiId: string;
    apiHash: string;
    account: string;
    active: boolean;
    phone: string;
} | undefined>;
