import {
  ForwardedFrom,
  GetMessageHistoryOfChannelResponse,
  MessageOfChannel,
  MessageOfChannel_MessageType,
  GetMessagesHistoryOfChannelSuccessResponse,
  ReactionFromMessage,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { Api, TelegramClient } from 'telegram';
import { ReactionFromMessageDto } from '../reactionDto/reactionsFromMessages.dto';
import { IsNotEmptyObject, IsNumber, IsString } from 'class-validator';

export class GetMessageHistoryOfChannelInputDto {
  client: TelegramClient;
  username: string;
  limit: number;
  offset: number;
}

export class GetMessagesHistoryOfChannelOutputDto {
  messages: MessageOfChannelOutputDto[];
  newOffest: number;
}

export class GetMessageHistoryOfChannelRequestDto {
  limit: number;
  offset: number;
  client: TelegramClient;
  username: string;
}

export class GetMessageHistoryOfChannelErrorResponseDto {
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class MessageOfChannelOutputDto {
  @IsNumber()
  id: number;
  @IsNotEmptyObject({}, { message: 'type can not be null' })
  type: MessageOfChannel_MessageType;
  @IsString()
  text: string;
  media: Api.TypeMessageMedia | undefined;
  @IsNotEmptyObject({}, { message: 'reactions can not be null' })
  reactions: ReactionFromMessageDto[];
  forwardedFrom?: ForwardedFromOutputDto;
  groupedId?: string;
}

export class MessageOfChannelDto implements MessageOfChannel {
  id: number;
  type: MessageOfChannel_MessageType;
  text: string;
  hasMedia: boolean;
  reactions: ReactionFromMessage[];
  forwardedFrom?: ForwardedFromDto;
  groupedId?: string;
}

export class GetMessagesHistoryOfChannelSuccessResponseDto
  implements GetMessagesHistoryOfChannelSuccessResponse
{
  messages: MessageOfChannelDto[];
  newOffset: number;
}

export class GetMessageHistoryOfChannelResponseDto
  implements GetMessageHistoryOfChannelResponse
{
  error?: GetMessageHistoryOfChannelErrorResponseDto;
  success?: GetMessagesHistoryOfChannelSuccessResponseDto;
}

export class ForwardedFromOutputDto {
  // extends Api.MessageFwdHeader {
  channelId: bigInt.BigInteger;
  originalMessageId: string;
}

export class ForwardedFromDto implements ForwardedFrom {
  channelUsername: string;
  originalMessageId: string;
}
