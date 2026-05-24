import { QueryGetPublicationsByPlanIdArgs } from "../../../../__generated__/graphql";
import { FetchPolicy } from "@apollo/client/core";
export declare const getPublicationsByPlanId: (variables: QueryGetPublicationsByPlanIdArgs, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "PublicationModel";
    id: string;
    postId?: string | null;
    status: string;
    startDate?: any | null;
    endDate?: any | null;
    content?: {
        __typename?: "ContentModel";
        id: string;
    } | null;
    plan: {
        __typename?: "PlanModel";
        id: string;
        name: string;
        startDate?: any | null;
        endDate?: any | null;
    };
    channel?: {
        __typename?: "TelegramChannelModel";
        id: string;
        username: string;
    } | null;
}[] | undefined>;
