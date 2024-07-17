import { MutationCreateTelegramAppArgs } from '../../../../__generated__/graphql';
export declare const createTelegramApp: (variables: MutationCreateTelegramAppArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "TelegramAppModel" | undefined;
    id: string;
} | undefined>;
