import { FetchPolicy } from "@apollo/client/core";
export declare const getTelegramChannelsByAccount: (options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "TelegramChannelModel";
    id: string;
    accessHash: string;
    account: string;
    channelId: string;
    selected: boolean;
    username: string;
    app: {
        __typename?: "TelegramAppModel";
        id: string;
        phone: string;
    };
}[] | undefined>;
