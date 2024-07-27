export declare const deactivateById: (variables: {
    id: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "DeactivateByIdOutput" | undefined;
    active: boolean;
} | undefined>;
