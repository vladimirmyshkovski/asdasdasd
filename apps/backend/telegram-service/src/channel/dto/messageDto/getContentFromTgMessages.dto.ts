import {
  GetContentFromTgMessagesByIdErrorResponse,
  GetContentFromTgMessagesByIdRequest,
  GetContentFromTgMessagesByIdResponse,
  GetContentFromTgMessagesByIdSuccessResponse,
  MessageContent,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { ChannelCredentials } from '..';

export class GetContentFromTgMessageOutputDto {
  text: string;
  url: string;
}

export class MessageContentDto implements MessageContent {
  text: string;
  url?: string;
  tgId: string;
}

export class GetContentFromTgMessagesOutputDto {
  contents: GetContentFromTgMessageOutputDto[];
}

export class GetContentFromTgMessageByIdInputDto {
  channel: ChannelCredentials;
  messageId: number;
}

export class GetContentFromTgMessagesByIdRequestDto
  implements GetContentFromTgMessagesByIdRequest
{
  channelId: string;
  messageIds: string[];
}

export class GetContentFromTgMessagesByIdResponseDto
  implements GetContentFromTgMessagesByIdResponse
{
  error?: GetContentFromTgMessagesByIdErrorResponseDto;
  success?: GetContentFromTgMessagesByIdSuccessResponseDto;
}

export class GetContentFromTgMessagesByIdSuccessResponseDto
  implements GetContentFromTgMessagesByIdSuccessResponse
{
  messageContents: MessageContent[];
}

export class GetContentFromTgMessagesByIdErrorResponseDto
  implements GetContentFromTgMessagesByIdErrorResponse
{
  code: TelegramChannelServiceErrorCode;
  message: string;
}
