import {
  ForwardedFrom,
  GetMessageHistoryOfChannelResponse,
  GetMessageHistoryOfChannelSuccessResponse,
  GetMessageHistoryOfChannelSuccessResponse_MessageType,
  MessagesHistoryOfChannelSuccessResponse,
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
  messages: GetMessageHistoryOfChannelOutputDto[];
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

export class GetMessageHistoryOfChannelOutputDto {
  @IsNumber()
  id: number;
  @IsNotEmptyObject({}, { message: 'type can not be null' })
  type: GetMessageHistoryOfChannelSuccessResponse_MessageType;
  @IsString()
  text: string;
  media: Api.TypeMessageMedia | undefined;
  @IsNotEmptyObject({}, { message: 'reactions can not be null' })
  reactions: ReactionFromMessageDto[];
  forwardedFrom?: ForwardedFromOutputDto;
  groupedId?: string;
}

export class GetMessageHistoryOfChannelSuccessResponseDto
  implements GetMessageHistoryOfChannelSuccessResponse
{
  id: number;
  type: GetMessageHistoryOfChannelSuccessResponse_MessageType;
  text: string;
  reactions: ReactionFromMessage[];
  forwardedFrom?: ForwardedFromDto;
  groupedId?: string;
}

export class GetMessageHistoryOfChannelResponseDto
  implements GetMessageHistoryOfChannelResponse
{
  error?: GetMessageHistoryOfChannelErrorResponseDto;
  success?: MessagesHistoryOfChannelSuccessResponse;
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
