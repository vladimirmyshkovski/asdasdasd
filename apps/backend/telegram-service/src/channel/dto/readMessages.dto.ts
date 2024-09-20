import {
  ReadMessagesErrorResponse,
  ReadMessagesRequest,
  ReadMessagesResponse,
  ReadMessagesSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { TelegramClient } from 'telegram';

export class ReadMessagesInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  ids: number[];
}

export class ReadMessagesRequestDto implements ReadMessagesRequest {
  channelId: string;
  messageIds: string[];
}

export class ReadMessagesResponseDto implements ReadMessagesResponse {
  error?: ReadMessagesErrorResponseDto;
  success?: ReadMessagesSuccessResponseDto;
}

export class ReadMessagesSuccessResponseDto
  implements ReadMessagesSuccessResponse
{
  read: boolean;
}

export class ReadMessagesErrorResponseDto implements ReadMessagesErrorResponse {
  code: TelegramChannelServiceErrorCode;
  message: string;
}
