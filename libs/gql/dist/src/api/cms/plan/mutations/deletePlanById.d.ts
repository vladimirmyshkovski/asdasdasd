export declare const deletePlanById: (variables: {
    id: string;
}, options: {
    token: string;
}) => Promise<{
    __typename?: "PlanModel" | undefined;
    id: string;
} | undefined>;
