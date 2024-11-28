import { TelegramClient } from 'telegram';
import {
  PinMessageErrorResponse,
  PinMessageRequest,
  PinMessageResponse,
  PinMessageSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';

export class PinMessageInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  id: number;
  silent: boolean;
}

export class PinMessageRequestDto implements PinMessageRequest {
  silent: boolean;
  channelId: string;
  messageId: string;
}

export class PinMessageResponseDto implements PinMessageResponse {
  error?: PinMessageErrorResponseDto;
  success?: PinMessageSuccessResponseDto;
}

export class PinMessageErrorResponseDto implements PinMessageErrorResponse {
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class PinMessageSuccessResponseDto implements PinMessageSuccessResponse {
  succeed: boolean;
}
