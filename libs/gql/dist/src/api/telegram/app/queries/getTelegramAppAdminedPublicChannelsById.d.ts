import { FetchPolicy } from "@apollo/client/core";
export declare const getTelegramAppAdminedPublicChannelsById: (variables: {
    id: string;
}, options: {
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
