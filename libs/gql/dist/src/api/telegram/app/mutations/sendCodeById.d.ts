export declare const sendCodeByAppId: (variables: {
    id: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "SendCodeByIdOutput";
    sent: boolean;
} | undefined>;
