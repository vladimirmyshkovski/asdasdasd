import { QueryGetTelegramChannelByIdArgs } from 'libs/gql/src/__generated__/graphql';
export declare const getTelegramChannelById: (variables: QueryGetTelegramChannelByIdArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "TelegramChannelModel" | undefined;
    id: string;
    accessHash: string;
    account: string;
    channelId: string;
    selected: boolean;
    username: string;
} | undefined>;
