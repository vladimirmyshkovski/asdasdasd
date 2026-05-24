export declare const publishPublicationById: (variables: {
    id: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationModel";
    id: string;
} | undefined>;
