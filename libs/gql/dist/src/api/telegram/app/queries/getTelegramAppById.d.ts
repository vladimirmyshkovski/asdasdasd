import type { QueryGetTelegramAppByIdArgs } from "../../../../__generated__/graphql";
import { FetchPolicy } from "@apollo/client/core";
export declare const getTelegramAppById: (variables: QueryGetTelegramAppByIdArgs, options: {
    token: string;
    withAdminedPublicChannels?: boolean;
    withChannels?: boolean;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "TelegramAppModel" | undefined;
    id: string;
    apiId: string;
    apiHash: string;
    account: string;
    active: boolean;
    phone: string;
} | undefined>;
