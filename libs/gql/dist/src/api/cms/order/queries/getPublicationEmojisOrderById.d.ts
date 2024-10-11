import { FetchPolicy } from "@apollo/client/core";
export declare const getPublicationEmojisOrderById: (variables: {
    id: string;
}, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "PublicationActionOrderModel" | undefined;
    id: string;
    count: number;
    publication?: {
        __typename?: "PublicationModel" | undefined;
        id: string;
    } | null | undefined;
    executions?: {
        __typename?: "PublicationActionOrderExecutionModel" | undefined;
        id: string;
        status?: string | null | undefined;
    } | null | undefined;
} | undefined>;
