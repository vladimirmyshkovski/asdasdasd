import type { QueryGetAdminedPublicChannelsByIdArgs } from '../../../../__generated__/graphql';
import { FetchPolicy } from '@apollo/client/core';
export declare const getTelegramAppAdminedPublicChannelsById: (variables: QueryGetAdminedPublicChannelsByIdArgs, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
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
