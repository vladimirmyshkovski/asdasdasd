import { FetchPolicy } from '@apollo/client/core';
export declare const getPublicationJoinsOrderExecutionById: (variables: {
    id: string;
}, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "PublicationActionOrderExecutionModel" | undefined;
    id: string;
    telegramAppId: string;
    order?: {
        __typename?: "PublicationActionOrderModel" | undefined;
        id: string;
    } | null | undefined;
} | undefined>;
