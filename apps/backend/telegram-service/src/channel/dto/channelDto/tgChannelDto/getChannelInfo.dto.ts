import bigInt from 'big-integer';
import { TelegramClient } from 'telegram/client/TelegramClient';
import {
  GetChannelInfoErrorResponse,
  GetChannelInfoRequest,
  GetChannelInfoResponse,
  GetChannelInfoSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { Api } from 'telegram';

export class GetChannelInfoRequestDto implements GetChannelInfoRequest {
  channelId: string;
}

export class GetChannelInfoSuccessResponseDto
  implements GetChannelInfoSuccessResponse
{
  blocked: boolean;
  hiddenPrehistory: boolean;
  antispam: boolean;
  participantsHidden: boolean;
  about: string;
  participantsCount: number;
  adminsCount: number;
  kickedCount: number;
  bannedCount: number;
  onlineCount?: number | undefined;
  unreadCount: number;
  pinnedMsgId?: number | undefined;
  linkedChatId?: number | undefined;
  channelPhoto?: Api.Photo | undefined;
}

export class GetChannelInfoErrorResponseDto
  implements GetChannelInfoErrorResponse
{
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class GetChannelInfoResponseDto implements GetChannelInfoResponse {
  error?: GetChannelInfoErrorResponseDto;
  success?: GetChannelInfoSuccessResponseDto;
}

export class GetChannelInfoInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
}

export class GetFullChannelInfoInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
}

export class ChatPhoto {
  hasVideo?: boolean;
  id: bigInt.BigInteger;
  strippedThumb?: Buffer;
  dcId: number;
}

export class GetChannelInfoDto {
  creator: boolean;
  member: boolean;
  title: string;
  username: string;
  photo?: ChatPhoto;
  date: string;
  channelId: string;
  accessHash: string;
  participantsCount?: number;
}
