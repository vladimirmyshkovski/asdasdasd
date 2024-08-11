import { CreateContentMutationVariables } from '../../__generated__/graphql';
export * from './content';
export * from './plan';
export * from './publication';
export * from './order';
export declare class CmsGraphApiClient {
    token: string;
    private contentClient;
    constructor(options: {
        token: string;
    });
    createContent(variables: CreateContentMutationVariables): Promise<{
        __typename?: "ContentModel" | undefined;
        id: string;
        versionId: string;
        raw: string;
    } | undefined>;
}
