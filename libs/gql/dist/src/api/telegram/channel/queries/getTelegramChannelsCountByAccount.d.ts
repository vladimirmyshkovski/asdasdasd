export declare const getTelegramChannelsCountByAccount: (options: {
    token: string;
}) => Promise<{
    __typename?: "GetTelegramChannelsCountByAccountOutput" | undefined;
    count: number;
} | undefined>;
