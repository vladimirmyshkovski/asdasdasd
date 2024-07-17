import type { QueryPresignedPutObjectArgs } from '../../../__generated__/graphql';
export declare const presignedPutObject: (variables: QueryPresignedPutObjectArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PresignedUrl" | undefined;
    url: string;
}>;
