import { MutationCreatePublicationArgs } from '../../../../__generated__/graphql';
export declare const createPublication: (variables: MutationCreatePublicationArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationModel";
    id: string;
} | undefined>;
