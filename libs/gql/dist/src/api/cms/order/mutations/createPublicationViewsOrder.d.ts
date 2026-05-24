import { MutationCreatePublicationViewsOrderArgs } from '../../../../__generated__/graphql';
export declare const createPublicationViewsOrder: (variables: MutationCreatePublicationViewsOrderArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationActionOrderModel";
    id: string;
    count: number;
} | undefined>;
