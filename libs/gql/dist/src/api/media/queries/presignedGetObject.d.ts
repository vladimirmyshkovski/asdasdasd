import type { QueryPresignedGetObjectArgs } from '../../../__generated__/graphql';
export declare const presignedGetObject: (variables: QueryPresignedGetObjectArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PresignedUrl" | undefined;
    url: string;
}>;
