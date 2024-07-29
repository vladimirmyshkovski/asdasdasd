export declare const publishPublicationById: (variables: {
    id: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationModel" | undefined;
    id: string;
} | undefined>;
