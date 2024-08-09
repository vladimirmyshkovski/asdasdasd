import { MutationUpdatePlanByIdArgs } from '../../../../__generated__/graphql';
export declare const updatePlanById: (variables: MutationUpdatePlanByIdArgs, options: {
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
