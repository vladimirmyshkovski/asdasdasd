import type { QueryPresignedGetObjectArgs } from '../../../__generated__/graphql';
import { FetchPolicy } from '@apollo/client/core';
export declare const presignedGetObject: (variables: QueryPresignedGetObjectArgs, options: {
    token: string;
    fetchPolicy: FetchPolicy;
}) => Promise<{
    __typename?: "PresignedUrl" | undefined;
    url: string;
}>;
