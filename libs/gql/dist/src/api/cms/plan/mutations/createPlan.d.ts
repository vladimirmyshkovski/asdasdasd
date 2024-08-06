import { MutationCreatePlanArgs } from '../../../../__generated__/graphql';
export declare const createPlan: (variables: MutationCreatePlanArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PlanModel" | undefined;
    id: string;
    name: string;
    startDate?: any;
    endDate?: any;
    channel?: {
        __typename?: "TelegramChannelModel" | undefined;
        id: string;
    } | null | undefined;
} | undefined>;
