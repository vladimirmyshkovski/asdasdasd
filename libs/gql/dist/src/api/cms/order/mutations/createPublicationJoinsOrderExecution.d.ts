import { MutationCreatePublicationJoinsOrderExecutionArgs } from '../../../../__generated__/graphql';
export declare const createPublicationJoinsOrderExecution: (variables: MutationCreatePublicationJoinsOrderExecutionArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationActionOrderExecutionModel" | undefined;
    id: string;
} | undefined>;
