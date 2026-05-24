import { FetchPolicy } from '@apollo/client/core';
export declare const getTelegramAppsCountByAccount: (options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "GetTelegramAppsCountByAccountOutput";
    count: number;
} | undefined>;
