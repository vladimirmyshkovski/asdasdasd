export declare const deleteTelegramAppById: (variables: {
    id: string;
    code: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "DeleteTelegramAppByIdOutput" | undefined;
    id: string;
} | undefined>;
