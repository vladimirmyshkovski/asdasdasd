import { TelegramClient } from 'telegram';
import {
  JoinLeaveChannelRequest,
  JoinLeaveChannelResponse,
  JoinLeaveChannelErrorResponse,
  JoinLeaveChannelSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/target/telegram/channel.pb';

export class JoinLeaveChannelInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
}

export class JoinLeaveChannelRequestDto implements JoinLeaveChannelRequest {
  channelId: string;
  organizationId?: string;
}

export class JoinLeaveChannelSuccessResponseDto implements JoinLeaveChannelSuccessResponse {
  succeed: boolean;
}

export class JoinLeaveChannelErrorResponseDto implements JoinLeaveChannelErrorResponse {
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class JoinLeaveChannelResponseDto implements JoinLeaveChannelResponse {
  error?: JoinLeaveChannelErrorResponseDto;
  success?: JoinLeaveChannelSuccessResponseDto;
}
