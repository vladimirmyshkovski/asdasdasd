import { FetchPolicy } from '@apollo/client/core';
export declare const getPublicationJoinsOrderById: (variables: {
    id: string;
}, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "PublicationActionOrderModel";
    id: string;
    count: number;
    publication?: {
        __typename?: "PublicationModel";
        id: string;
    } | null;
} | undefined>;
