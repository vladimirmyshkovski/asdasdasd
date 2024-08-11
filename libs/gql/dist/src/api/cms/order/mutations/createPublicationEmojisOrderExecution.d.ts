import { MutationCreatePublicationEmojisOrderExecutionArgs } from '../../../../__generated__/graphql';
export declare const createPublicationEmojisOrderExecution: (variables: MutationCreatePublicationEmojisOrderExecutionArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationActionOrderExecutionModel" | undefined;
    id: string;
} | undefined>;
