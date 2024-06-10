export declare const getTelegramChannelsByAccount: (options: {
    token: string;
}) => Promise<{
    __typename?: "TelegramChannelModel";
    id: number;
    active: boolean;
    accessHash: string;
    account: string;
    channelId: string;
    raw: string;
    selected: boolean;
    username: string;
}[]>;
