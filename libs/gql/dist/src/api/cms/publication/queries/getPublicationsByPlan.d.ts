import { QueryGetPublicationsByPlanIdArgs } from '../../../../__generated__/graphql';
export declare const getPublicationsByPlanId: (variables: QueryGetPublicationsByPlanIdArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationModel" | undefined;
    id: string;
}[] | undefined>;
