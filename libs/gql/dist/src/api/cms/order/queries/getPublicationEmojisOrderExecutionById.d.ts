import { FetchPolicy } from '@apollo/client/core';
export declare const getPublicationEmojisOrderExecutionById: (variables: {
    id: string;
}, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "PublicationActionOrderExecutionModel";
    id: string;
    telegramAppId: string;
    order?: {
        __typename?: "PublicationActionOrderModel";
        id: string;
    } | null;
} | undefined>;
