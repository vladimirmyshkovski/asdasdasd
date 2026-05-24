import { QueryGetPlanByIdArgs } from "../../../../__generated__/graphql";
import { FetchPolicy } from "@apollo/client/core";
export declare const getPlanById: (variables: QueryGetPlanByIdArgs, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "PlanModel";
    id: string;
    name: string;
    startDate?: any | null;
    endDate?: any | null;
    totalPublicationsCount: number;
    archivedPublicationsCount: number;
    createdPublicationsCount: number;
    plannedPublicationsCount: number;
    publishedPublicationsCount: number;
    channel?: {
        __typename?: "TelegramChannelModel";
        id: string;
        app: {
            __typename?: "TelegramAppModel";
            id: string;
        };
    } | null;
} | undefined>;
