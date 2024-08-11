import { MutationCreatePublicationJoinsOrderArgs } from '../../../../__generated__/graphql';
export declare const createPublicationJoinsOrder: (variables: MutationCreatePublicationJoinsOrderArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationActionOrderModel" | undefined;
    id: string;
    count: number;
} | undefined>;
