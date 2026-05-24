import { MutationUpdateTelegramChannelByIdArgs } from '../../../../__generated__/graphql';
export declare const updateTelegramChannelById: (variables: MutationUpdateTelegramChannelByIdArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "TelegramChannelModel";
    id: string;
    username: string;
} | undefined>;
