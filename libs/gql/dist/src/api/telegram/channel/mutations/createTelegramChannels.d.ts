import { MutationCreateTelegramChannelsArgs } from '../../../../__generated__/graphql';
export declare const createTelegramChannels: (variables: MutationCreateTelegramChannelsArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "CreateTelegramChannelsOutput" | undefined;
    channels: {
        __typename?: "CreateTelegramChannelByIdOutput" | undefined;
        id: string;
        username: string;
    }[];
} | undefined>;
