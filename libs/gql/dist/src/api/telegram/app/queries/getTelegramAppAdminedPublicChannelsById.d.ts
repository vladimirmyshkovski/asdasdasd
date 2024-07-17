import type { QueryGetAdminedPublicChannelsByIdArgs } from '../../../../__generated__/graphql';
export declare const getTelegramAppAdminedPublicChannelsById: (variables: QueryGetAdminedPublicChannelsByIdArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "AdminedPublicChannelModel" | undefined;
    title: string;
    participantsCount: number;
    username: string;
    accessHash: string;
    creator: boolean;
    channelId: string;
    date: string;
}[] | undefined>;
