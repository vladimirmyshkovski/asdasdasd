import { CreateContentMutationVariables } from 'libs/gql/src/__generated__/graphql';
import { createContent } from './mutations';
export declare class ContentGraphApiClient {
    token: string;
    constructor(options: {
        token: string;
    });
    create(variables: CreateContentMutationVariables): Promise<{
        __typename?: "ContentModel" | undefined;
        id: string;
        versionId: string;
        raw: string;
    } | undefined>;
}
export { createContent };
