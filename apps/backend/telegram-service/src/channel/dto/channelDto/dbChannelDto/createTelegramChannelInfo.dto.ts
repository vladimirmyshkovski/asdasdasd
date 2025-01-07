import {
  CreateTelegramChannelInfoArgs,
  CreateTelegramChannelInfoReturns,
} from '@apps/backend/telegram-service/edgeql/queries';

export class CreateTelegramChannelInfoInputDto
  implements CreateTelegramChannelInfoArgs
{
  channelId: string;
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
  pinnedMsgId?: string;
  linkedChatId?: string;
  photo?: string;
}

export class CreateTelegramChannelInfoOutputDto
  implements CreateTelegramChannelInfoReturns
{
  id: string;
}
