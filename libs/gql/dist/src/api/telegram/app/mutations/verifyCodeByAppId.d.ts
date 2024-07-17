export declare const verifyCodeByAppId: (variables: {
    id: string;
    code: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "VerifyCodeByIdOutput" | undefined;
    verified: boolean;
} | undefined>;
