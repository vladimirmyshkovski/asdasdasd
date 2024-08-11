import { MutationCreatePublicationEmojisOrderArgs } from '../../../../__generated__/graphql';
export declare const createPublicationEmojisOrder: (variables: MutationCreatePublicationEmojisOrderArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationActionOrderModel" | undefined;
    id: string;
    count: number;
} | undefined>;
