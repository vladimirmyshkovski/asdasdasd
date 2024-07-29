export declare const deletePublicationById: (variables: {
    id: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationModel" | undefined;
    id: string;
} | undefined>;
