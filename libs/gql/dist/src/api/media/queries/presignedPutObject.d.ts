import type { QueryPresignedPutObjectArgs } from '../../../__generated__/graphql';
import { FetchPolicy } from '@apollo/client/core';
export declare const presignedPutObject: (variables: QueryPresignedPutObjectArgs, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "PresignedUrl" | undefined;
    url: string;
}>;
