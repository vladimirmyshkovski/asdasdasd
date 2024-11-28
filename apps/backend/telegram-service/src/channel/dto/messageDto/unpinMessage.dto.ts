import { TelegramClient } from 'telegram';
import {
  UnpinMessageErrorResponse,
  UnpinMessageRequest,
  UnpinMessageResponse,
  UnpinMessageSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';

export class UnpinMessageInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  id: number;
  silent: boolean;
}

export class UnpinMessageRequestDto implements UnpinMessageRequest {
  silent: boolean;
  channelId: string;
  messageId: string;
}

export class UnpinMessageResponseDto implements UnpinMessageResponse {
  error?: UnpinMessageErrorResponseDto;
  success?: UnpinMessageSuccessResponseDto;
}

export class UnpinMessageErrorResponseDto implements UnpinMessageErrorResponse {
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class UnpinMessageSuccessResponseDto
  implements UnpinMessageSuccessResponse
{
  succeed: boolean;
}
