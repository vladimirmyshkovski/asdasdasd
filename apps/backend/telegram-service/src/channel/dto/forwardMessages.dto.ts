import { TelegramClient } from 'telegram';
import {
  ForwardMessagesRequest,
  ForwardMessagesResponse,
  ForwardMessagesErrorResponse,
  ForwardMessagesSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import * as bigInt from 'big-integer';

export class ForwardMessagesInputDto {
  usernameFrom: string;
  usernameTo: string;
  client: TelegramClient;
  ids: number[];
}

export class ForwardMessagesRequestDto implements ForwardMessagesRequest {
  appId: string;
  fromChannelUsername: string;
  toChannelUsername: string;
  messageIds: string[];
}

export class ForwardMessagesSuccessResponseDto
  implements ForwardMessagesSuccessResponse
{
  newMessageId: string;
}

export class ForwardMessagesErrorResponseDto
  implements ForwardMessagesErrorResponse
{
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class ForwardMessagesResponseDto implements ForwardMessagesResponse {
  error?: ForwardMessagesErrorResponseDto;
  success?: ForwardMessagesSuccessResponseDto;
}
