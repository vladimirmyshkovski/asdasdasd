import { MutationCreateContentArgs } from '../../../../__generated__/graphql';
export declare const createContent: (variables: MutationCreateContentArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "ContentModel" | undefined;
    id: string;
    versionId: string;
    raw: string;
} | undefined>;
