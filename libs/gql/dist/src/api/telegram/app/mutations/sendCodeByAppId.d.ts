export declare const sendCodeByAppId: (variables: {
    id: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "SendCodeByIdOutput" | undefined;
    sent: boolean;
} | undefined>;
