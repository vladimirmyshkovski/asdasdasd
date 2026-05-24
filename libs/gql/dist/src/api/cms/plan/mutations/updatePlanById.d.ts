import { MutationUpdatePlanByIdArgs } from '../../../../__generated__/graphql';
export declare const updatePlanById: (variables: MutationUpdatePlanByIdArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PlanModel";
    id: string;
    name: string;
    startDate?: any | null;
    endDate?: any | null;
    channel?: {
        __typename?: "TelegramChannelModel";
        id: string;
    } | null;
} | undefined>;
