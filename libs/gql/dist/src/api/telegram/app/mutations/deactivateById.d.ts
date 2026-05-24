export declare const deactivateById: (variables: {
    id: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "DeactivateByIdOutput";
    active: boolean;
} | undefined>;
