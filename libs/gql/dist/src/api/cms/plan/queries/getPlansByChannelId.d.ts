import { QueryGetPlansByChannelIdArgs } from "../../../../__generated__/graphql";
import { FetchPolicy } from "@apollo/client/core";
export declare const getPlansByChannelId: (variables: QueryGetPlansByChannelIdArgs, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "PlanModel" | undefined;
    id: string;
    name: string;
    startDate?: any;
    endDate?: any;
    totalPublicationsCount?: number | null | undefined;
    archivedPublicationsCount?: number | null | undefined;
    createdPublicationsCount?: number | null | undefined;
    planedPublicationsCount?: number | null | undefined;
    publishedPublicationsCount?: number | null | undefined;
    channel?: {
        __typename?: "TelegramChannelModel" | undefined;
        app: {
            __typename?: "TelegramAppModel" | undefined;
            id: string;
        };
    } | null | undefined;
}[] | undefined>;
