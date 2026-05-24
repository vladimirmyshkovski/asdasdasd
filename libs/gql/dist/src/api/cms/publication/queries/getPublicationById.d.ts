import { QueryGetPublicationByIdArgs } from '../../../../__generated__/graphql';
import { FetchPolicy } from '@apollo/client/core';
export declare const getPublicationById: (variables: QueryGetPublicationByIdArgs, options: {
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
        versionId: string;
        raw: string;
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
    orders?: Array<{
        __typename?: "PublicationActionOrderModel";
        id: string;
        count: number;
        completed?: boolean | null;
        totalExecutionsCount?: number | null;
        archivedExecutionsCount?: number | null;
        createdExecutionsCount?: number | null;
        processedExecutionsCount?: number | null;
        completedExecutionsCount?: number | null;
        canceledExecutionsCount?: number | null;
        status?: string | null;
    }> | null;
} | undefined>;
