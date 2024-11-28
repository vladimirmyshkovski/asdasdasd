import { TelegramClient } from 'telegram';
import {
  GetAllPinnedMessagesErrorResponse,
  GetAllPinnedMessagesRequest,
  GetAllPinnedMessagesResponse,
  GetAllPinnedMessagesSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { MessageOfChannelDto } from '..';

export class GetAllPinnedMessagesInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  offset: number;
  limit: number;
}

export class GetAllPinnedMessagesRequestDto
  implements GetAllPinnedMessagesRequest
{
  channelId: string;
  offset: number;
  limit: number;
}

export class GetAllPinnedMessagesResponseDto
  implements GetAllPinnedMessagesResponse
{
  error?: GetAllPinnedMessagesErrorResponseDto;
  success?: GetAllPinnedMessagesSuccessResponseDto;
}

export class GetAllPinnedMessagesErrorResponseDto
  implements GetAllPinnedMessagesErrorResponse
{
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class GetAllPinnedMessagesSuccessResponseDto
  implements GetAllPinnedMessagesSuccessResponse
{
  pinnedMessages: MessageOfChannelDto[];
}
