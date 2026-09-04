import {
  InviteToTelegramChannelByUsernamesErrorResponse,
  InviteToTelegramChannelByUsernamesRequest,
  InviteToTelegramChannelByUsernamesResponse,
  InviteToTelegramChannelByUsernamesSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/target/telegram/channel.pb';
import { TelegramClient } from 'telegram';

export class InviteToTelegramChannelByUsernamesRequestDto implements InviteToTelegramChannelByUsernamesRequest {
  id: string;
  usernames: string[];
  organizationId?: string;
}

export class InviteToTelegramChannelByUsernamesInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  usernames: string[];
}

export class InviteToTelegramChannelByUsernamesSuccessResponseDto implements InviteToTelegramChannelByUsernamesSuccessResponse {
  id: string;
}

export class InviteToTelegramChannelByUsernamesErrorResponseDto implements InviteToTelegramChannelByUsernamesErrorResponse {
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class InviteToTelegramChannelByUsernamesResponseDto implements InviteToTelegramChannelByUsernamesResponse {
  error?: InviteToTelegramChannelByUsernamesErrorResponseDto;
  success?: InviteToTelegramChannelByUsernamesSuccessResponseDto;
}

export class InviteToTelegramChannelByUsernamesOutputDto {
  usernames: string[];
}
