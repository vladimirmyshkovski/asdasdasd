import { MutationUpdatePublicationByIdArgs } from '../../../../__generated__/graphql';
export declare const updatePublicationById: (variables: MutationUpdatePublicationByIdArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationModel" | undefined;
    id: string;
} | undefined>;
