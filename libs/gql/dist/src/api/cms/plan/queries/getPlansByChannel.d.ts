import { QueryGetPlansByChannelArgs } from '../../../../__generated__/graphql';
export declare const getPlansByChannel: (variables: QueryGetPlansByChannelArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PlanModel" | undefined;
    id: string;
    name: string;
}[] | undefined>;
