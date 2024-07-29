import { QueryGetPublicationByIdArgs } from '../../../../__generated__/graphql';
export declare const getPublicationById: (variables: QueryGetPublicationByIdArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationModel" | undefined;
    id: string;
    postId?: string | null | undefined;
    status: string;
    content?: {
        __typename?: "ContentModel" | undefined;
        id: string;
    } | null | undefined;
    plan: {
        __typename?: "PlanModel" | undefined;
        id: string;
    };
} | undefined>;
