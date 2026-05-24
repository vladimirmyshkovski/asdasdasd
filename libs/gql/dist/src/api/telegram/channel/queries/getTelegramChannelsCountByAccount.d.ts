import { FetchPolicy } from '@apollo/client/core';
export declare const getTelegramChannelsCountByAccount: (options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "GetTelegramChannelsCountByAccountOutput";
    count: number;
} | undefined>;
