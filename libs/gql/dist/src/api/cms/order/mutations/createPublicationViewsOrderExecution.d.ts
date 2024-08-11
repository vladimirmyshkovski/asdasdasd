import { MutationCreatePublicationViewsOrderExecutionArgs } from '../../../../__generated__/graphql';
export declare const createPublicationViewsOrderExecution: (variables: MutationCreatePublicationViewsOrderExecutionArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationActionOrderExecutionModel" | undefined;
    id: string;
} | undefined>;
