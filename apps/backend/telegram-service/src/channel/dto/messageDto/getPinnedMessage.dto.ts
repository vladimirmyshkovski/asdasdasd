import { TelegramClient } from 'telegram';
import {
  GetPinnedMessageErrorResponse,
  GetPinnedMessageRequest,
  GetPinnedMessageResponse,
  GetPinnedMessageSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { MessageOfChannelDto } from '..';

export class GetPinnedMessageInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
}

export class GetPinnedMessageRequestDto implements GetPinnedMessageRequest {
  channelId: string;
}

export class GetPinnedMessageResponseDto implements GetPinnedMessageResponse {
  error?: GetPinnedMessageErrorResponseDto;
  success?: GetPinnedMessageSuccessResponseDto;
}

export class GetPinnedMessageErrorResponseDto
  implements GetPinnedMessageErrorResponse
{
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class GetPinnedMessageSuccessResponseDto
  implements GetPinnedMessageSuccessResponse
{
  pinnedMessage: MessageOfChannelDto;
}
