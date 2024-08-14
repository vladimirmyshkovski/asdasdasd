import { QueryGetTelegramChannelByIdArgs } from 'libs/gql/src/__generated__/graphql';
import { FetchPolicy } from '@apollo/client/core';
export declare const getTelegramChannelById: (variables: QueryGetTelegramChannelByIdArgs, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "TelegramChannelModel" | undefined;
    id: string;
    accessHash: string;
    account: string;
    channelId: string;
    selected: boolean;
    username: string;
    info?: {
        __typename?: "TelegramChannelInfoModel" | undefined;
        blocked: boolean;
        hiddenPrehistory: boolean;
        antispam: boolean;
        participantsHidden: boolean;
        about: string;
        participantsCount: number;
        adminsCount: number;
        kickedCount: number;
        bannedCount: number;
        onlineCount?: number | null | undefined;
        unreadCount: number;
        pinnedMsgId?: number | null | undefined;
        linkedChatId?: number | null | undefined;
    } | null | undefined;
    history?: {
        __typename?: "MessagesHistoryModel" | undefined;
        id: number;
        type: string;
        text: string;
        reactions?: {
            __typename?: "ReactionFromMessageModel" | undefined;
            count: number;
            reactionEmoji?: {
                __typename?: "ReactionEmojiModel" | undefined;
                type: string;
                emoji?: string | null | undefined;
            } | null | undefined;
        }[] | null | undefined;
    }[] | null | undefined;
} | undefined>;
