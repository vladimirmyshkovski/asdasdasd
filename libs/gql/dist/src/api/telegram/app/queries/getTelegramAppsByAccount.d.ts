export declare const getTelegramAppsByAccount: (options: {
    token: string;
}) => Promise<{
    __typename?: "TelegramAppModel" | undefined;
    id: string;
    apiId: string;
    apiHash: string;
    phone: string;
    active: boolean;
}[] | undefined>;
