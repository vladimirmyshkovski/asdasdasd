import { QueryGetPublicationByIdArgs } from '../../../../__generated__/graphql';
export declare const getPublicationById: (variables: QueryGetPublicationByIdArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PublicationModel" | undefined;
    id: string;
}[] | undefined>;
