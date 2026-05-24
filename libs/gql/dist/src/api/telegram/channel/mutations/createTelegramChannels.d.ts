import { MutationCreateTelegramChannelsArgs } from '../../../../__generated__/graphql';
export declare const createTelegramChannels: (variables: MutationCreateTelegramChannelsArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "CreateTelegramChannelsOutput";
    channels: Array<{
        __typename?: "CreateTelegramChannelByIdOutput";
        id: string;
        username: string;
    }>;
} | undefined>;
