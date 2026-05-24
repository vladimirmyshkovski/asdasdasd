export declare const deleteTelegramAppById: (variables: {
    id: string;
    code: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "DeleteTelegramAppByIdOutput";
    id: string;
} | undefined>;
