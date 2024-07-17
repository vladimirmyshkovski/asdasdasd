import { MutationCreatePlanArgs } from '../../../../__generated__/graphql';
export declare const createPlan: (variables: MutationCreatePlanArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PlanModel" | undefined;
    id: string;
    name: string;
    channel: string;
    startAt?: any;
    endAt?: any;
} | undefined>;
