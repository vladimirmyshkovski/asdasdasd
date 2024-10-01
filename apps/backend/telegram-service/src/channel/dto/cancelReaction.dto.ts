import { TelegramClient } from 'telegram';
import {
  CancelReactionRequest,
  CancelReactionResponse,
  CancelReactionErrorResponse,
  CancelReactionSuccessResponse,
  TelegramChannelServiceErrorCode,
  EmoticonEnum,
} from '@kvads/proto/dist/target/telegram/channel.pb';

export class CancelReactionInputDto {
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  msgId: number;
  client: TelegramClient;
}

export class CancelReactionRequestDto implements CancelReactionRequest {
  channelId: string;
  messageId: string;
}

export class CancelReactionResponseDto implements CancelReactionResponse {
  error?: CancelReactionErrorResponseDto;
  success?: CancelReactionSuccessResponseDto;
}

export class CancelReactionSuccessResponseDto
  implements CancelReactionSuccessResponse
{
  succeed: boolean;
}

export class CancelReactionErrorResponseDto
  implements CancelReactionErrorResponse
{
  code: TelegramChannelServiceErrorCode;
  message: string;
}
