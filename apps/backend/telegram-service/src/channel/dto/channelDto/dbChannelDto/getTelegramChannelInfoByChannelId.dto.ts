import {
  GetTelegramChannelInfoByChannelIdArgs,
  GetTelegramChannelInfoByChannelIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';

export class GetTelegramChannelInfoByChannelIdInputDto implements GetTelegramChannelInfoByChannelIdArgs {
  channelId: string;
  // T2.3 Phase 3: optional for backward compat.
  organizationId?: string;
}

export class GetTelegramChannelInfoByChannelIdOutputDto implements NonNullable<GetTelegramChannelInfoByChannelIdReturns> {
  id: string;
  blocked: boolean;
  hiddenPrehistory: boolean;
  antispam: boolean;
  participantsHidden: boolean;
  about: string;
  participantsCount: string;
  adminsCount: string;
  kickedCount: string;
  bannedCount: string;
  onlineCount: string;
  unreadCount: string;
  pinnedMsgId: string | null;
  linkedChatId: string | null;
  photo: string | null;
}
