import { FetchPolicy } from "@apollo/client/core";
export declare const getPublicationEmojisOrderById: (variables: {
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
    executions?: {
        __typename?: "PublicationActionOrderExecutionModel";
        id: string;
        status?: string | null;
    } | null;
} | undefined>;
