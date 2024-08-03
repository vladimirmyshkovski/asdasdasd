import { QueryGetPlanByIdArgs } from '../../../../__generated__/graphql';
import { FetchPolicy } from '@apollo/client/core';
export declare const getPlanById: (variables: QueryGetPlanByIdArgs, options: {
    token: string;
    fetchPolicy: FetchPolicy;
}) => Promise<{
    __typename?: "PlanModel" | undefined;
    id: string;
    name: string;
    channel?: {
        __typename?: "TelegramChannelModel" | undefined;
        id: string;
        app: {
            __typename?: "TelegramAppModel" | undefined;
            id: string;
        };
    } | null | undefined;
} | undefined>;
