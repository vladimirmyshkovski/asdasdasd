export declare const getPublicationEmojisOrderById: (variables: {
    id: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationActionOrderModel" | undefined;
    id: string;
    count: number;
    publication?: {
        __typename?: "PublicationModel" | undefined;
        id: string;
    } | null | undefined;
} | undefined>;
