import { QueryGetPlansByChannelIdArgs } from '../../../../__generated__/graphql';
export declare const getPlansByChannelId: (variables: QueryGetPlansByChannelIdArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PlanModel" | undefined;
    id: string;
    name: string;
}[] | undefined>;
