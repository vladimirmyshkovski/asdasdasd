import { QueryGetPublicationsByPlanIdArgs } from '../../../../__generated__/graphql';
import { FetchPolicy } from '@apollo/client/core';
export declare const getPublicationsByPlanId: (variables: QueryGetPublicationsByPlanIdArgs, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "PublicationModel" | undefined;
    id: string;
    postId?: string | null | undefined;
    status: string;
    startDate?: any;
    endDate?: any;
    content?: {
        __typename?: "ContentModel" | undefined;
        id: string;
    } | null | undefined;
    plan: {
        __typename?: "PlanModel" | undefined;
        id: string;
        name: string;
        startDate?: any;
        endDate?: any;
    };
    channel?: {
        __typename?: "TelegramChannelModel" | undefined;
        id: string;
        username: string;
    } | null | undefined;
}[] | undefined>;
