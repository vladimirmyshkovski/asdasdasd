import { QueryGetPlanByIdArgs } from "../../../../__generated__/graphql";
import { FetchPolicy } from "@apollo/client/core";
export declare const getPlanById: (variables: QueryGetPlanByIdArgs, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "PlanModel" | undefined;
    id: string;
    name: string;
    startDate?: any;
    endDate?: any;
    totalPublicationsCount: number;
    archivedPublicationsCount: number;
    createdPublicationsCount: number;
    plannedPublicationsCount: number;
    publishedPublicationsCount: number;
    channel?: {
        __typename?: "TelegramChannelModel" | undefined;
        id: string;
        app: {
            __typename?: "TelegramAppModel" | undefined;
            id: string;
        };
    } | null | undefined;
} | undefined>;
