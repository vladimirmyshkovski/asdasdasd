import { FetchPolicy } from "@apollo/client/core";
export declare const getTelegramChannelsByAccount: (options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "TelegramChannelModel" | undefined;
    id: string;
    accessHash: string;
    account: string;
    channelId: string;
    selected: boolean;
    username: string;
    app: {
        __typename?: "TelegramAppModel" | undefined;
        id: string;
        phone: string;
    };
}[] | undefined>;
