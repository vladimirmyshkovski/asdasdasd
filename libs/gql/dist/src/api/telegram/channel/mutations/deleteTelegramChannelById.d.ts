export declare const deleteTelegramChannelById: (variables: {
    id: string;
    code: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "TelegramChannelModel" | undefined;
    id: string;
} | undefined>;
