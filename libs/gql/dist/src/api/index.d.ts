import { CreateContentMutationVariables } from '../__generated__/graphql';
export * from './media';
export * from './cms';
export * from './telegram';
export * from './payment';
export declare class GraphApiClient {
    token: string;
    private cmsClient;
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
