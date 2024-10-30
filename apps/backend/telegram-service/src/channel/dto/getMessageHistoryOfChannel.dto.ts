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
import { ReactionFromMessageDto } from './reactionsFromMessages.dto';
import {
  IsNotEmptyObject,
  IsNumber,
  IsString,
  Validate,
} from 'class-validator';

export class GetMessageHistoryOfChannelInputDto {
  client: TelegramClient;
  username: string;
  limit: number;
  offset: number;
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

  // constructor(message: Api.TypeMessage) {
  //   this.id = message.id;
  //   if (message.className == 'Message') {
  //     // this.setType(
  //     //   GetMessageHistoryOfChannelSuccessResponse_MessageType.REGULAR,
  //     // );
  //     //this.setText(message.message);
  //     this.media = message.media;
  //     // this.setReactions(
  //     //   GetMessageHistoryOfChannelOutputDto.getReactionsFromMessage(message),
  //     // );
  //     if (message.fwdFrom) {
  //       this.setForwardedFrom(message.fwdFrom);
  //     }
  //   } else if (message.className == 'MessageService') {
  //     // this.setType(
  //     //   GetMessageHistoryOfChannelSuccessResponse_MessageType.REGULAR,
  //     // );
  //     //this.setText(message.action.className.replace('MessageAction', ''));
  //   }
  // }

  // setText(text: string) {
  //   if (text == null) throw new Error('text can not be null');
  //   this.text = text;
  // }

  // setType(type: GetMessageHistoryOfChannelSuccessResponse_MessageType) {
  //   if (type == null) throw new Error('type can not be null');
  //   this.type = type;
  // }

  // setReactions(reactions: ReactionFromMessageDto[]) {
  //   if (reactions == null) throw new Error('reactions can not be null');
  //   this.reactions = reactions;
  // }

  // setForwardedFrom(fwdFrom: Api.MessageFwdHeader | undefined) {
  //   if (
  //     fwdFrom == null ||
  //     fwdFrom.channelPost == null ||
  //     fwdFrom.fromId == null ||
  //     fwdFrom.fromId.className != 'PeerChannel'
  //   )
  //     throw new Error(
  //       'value of source of forwarding was null or not is channel',
  //     );

  //   this.forwardedFrom = {
  //     channelId: fwdFrom.fromId.channelId,
  //     originalMessageId: fwdFrom.channelPost.toString(),
  //   };
  // }

  // public static getReactionsFromMessage(
  //   message: Api.Message,
  // ): ReactionFromMessageDto[] {
  //   const reactions: ReactionFromMessageDto[] = [];
  //   const reactionsCount: Api.ReactionCount[] | undefined =
  //     message.reactions?.results;

  //   if (reactionsCount)
  //     for (const reactionCount of reactionsCount) {
  //       reactions.push(new ReactionFromMessageDto(reactionCount));
  //     }

  //   return reactions;
  // }

  // public static fromTgMessage(
  //   message: Api.Message,
  // ): GetMessageHistoryOfChannelOutputDto {
  //   if (message.className == 'Message') {
  //     return {
  //       id: message.id,
  //       text: message.message,
  //       type: GetMessageHistoryOfChannelSuccessResponse_MessageType.REGULAR,
  //       reactions:
  //         GetMessageHistoryOfChannelOutputDto.getReactionsFromMessage(message),
  //       media: message.media,
  //       forwardedFrom: message.fwdFrom,
  //     };
  //   } else if (message.className == 'MessageService') {
  //     return {
  //       id: message.id,
  //       text: message.message,
  //       type: GetMessageHistoryOfChannelSuccessResponse_MessageType.REGULAR,
  //       reactions: [],
  //     };
  //   } else throw new Error();
  // }
}

export class GetMessageHistoryOfChannelSuccessResponseDto
  implements GetMessageHistoryOfChannelSuccessResponse
{
  id: number;
  type: GetMessageHistoryOfChannelSuccessResponse_MessageType;
  text: string;
  reactions: ReactionFromMessage[];
  forwardedFrom?: ForwardedFromDto;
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
