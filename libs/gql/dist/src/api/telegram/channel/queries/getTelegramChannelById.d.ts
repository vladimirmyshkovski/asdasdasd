import { FetchPolicy } from "@apollo/client/core";
export declare const getTelegramChannelById: (variables: {
    id: string;
}, options: {
    token: string;
    fetchPolicy?: FetchPolicy;
}) => Promise<{
    __typename?: "TelegramChannelModel";
    id: string;
    accessHash: string;
    account: string;
    channelId: string;
    selected: boolean;
    username: string;
    info?: {
        __typename?: "TelegramChannelInfoModel";
        blocked: boolean;
        hiddenPrehistory: boolean;
        antispam: boolean;
        participantsHidden: boolean;
        about: string;
        participantsCount: number;
        adminsCount: number;
        kickedCount: number;
        bannedCount: number;
        onlineCount?: number | null;
        unreadCount: number;
        pinnedMsgId?: number | null;
        linkedChatId?: number | null;
    } | null;
    history?: Array<{
        __typename?: "MessagesHistoryModel";
        id: number;
        type: string;
        text: string;
        reactions?: Array<{
            __typename?: "ReactionFromMessageModel";
            count: number;
            reactionEmoji?: {
                __typename?: "ReactionEmojiModel";
                type: string;
                emoji: string;
            } | null;
        }> | null;
    }> | null;
} | undefined>;
