import { FetchPolicy } from '@apollo/client/core';
export declare const getTelegramAppsByAccount: (options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "TelegramAppModel";
    id: string;
    apiId: string;
    apiHash: string;
    phone: string;
    active: boolean;
}[] | undefined>;
