import {
  ForwardedFrom,
  GetMessageHistoryOfChannelByChannelIdErrorResponse,
  GetMessageHistoryOfChannelByChannelIdRequest,
  GetMessageHistoryOfChannelByChannelIdResponse,
  GetMessageHistoryOfChannelByChannelIdSuccessResponse,
  GetMessageHistoryOfChannelByChannelIdSuccessResponse_MessageType,
  MessagesHistoryOfChannelByChannelIdSuccessResponse,
  ReactionFromMessage,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { Api, TelegramClient } from 'telegram';

import { ReactionFromMessageDto } from './reactionsFromMessages.dto';

export class GetMessageHistoryOfChannelByChannelIdInputDto {
  client: TelegramClient;
  // channelId: bigInt.BigInteger;
  // accessHash: bigInt.BigInteger;
  username: string;
  limit: number;
  offset: number;
}

export class GetMessageHistoryOfChannelByChannelIdRequestDto
  implements GetMessageHistoryOfChannelByChannelIdRequest
{
  limit: number;
  offset: number;
  channelUsername: string;
  appId: string;
  channelId: string;
}

export class GetMessageHistoryOfChannelByChannelIdErrorResponseDto
  implements GetMessageHistoryOfChannelByChannelIdErrorResponse
{
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class GetMessageHistoryOfChannelByChannelIdOutputDto {
  id: number;
  type: GetMessageHistoryOfChannelByChannelIdSuccessResponse_MessageType;
  text: string;
  hasMedia: boolean;
  reactions: ReactionFromMessageDto[];
  forwardedFrom?: ForwardedFromOutputDto;

  constructor(message: Api.TypeMessage) {
    this.id = message.id;
    if (message.className == 'Message') {
      this.setType(
        GetMessageHistoryOfChannelByChannelIdSuccessResponse_MessageType.REGULAR,
      );
      this.setText(message.message);
      this.setHasMedia(message.media);
      this.setReactions(this.getReactionsFromMessage(message));
      if (message.fwdFrom) {
        this.setForwardedFrom(message.fwdFrom);
      }
    } else if (message.className == 'MessageService') {
      this.setType(
        GetMessageHistoryOfChannelByChannelIdSuccessResponse_MessageType.SERVICE,
      );
      this.setText(message.action.className.replace('MessageAction', ''));
    }
  }

  setText(text: string) {
    if (text == null) throw new Error('text can not be null');
    this.text = text;
  }

  setType(
    type: GetMessageHistoryOfChannelByChannelIdSuccessResponse_MessageType,
  ) {
    if (type == null) throw new Error('type can not be null');
    this.type = type;
  }

  setHasMedia(media: Api.TypeMessageMedia | undefined) {
    if (media) this.hasMedia = true;
    else this.hasMedia = false;
  }

  setReactions(reactions: ReactionFromMessageDto[]) {
    if (reactions == null) throw new Error('reactions can not be null');
    this.reactions = reactions;
  }

  setForwardedFrom(fwdFrom: Api.MessageFwdHeader | undefined) {
    if (
      fwdFrom == null ||
      fwdFrom.channelPost == null ||
      fwdFrom.fromId == null ||
      fwdFrom.fromId.className != 'PeerChannel'
    )
      throw new Error(
        'value of source of forwarding was null or not is channel',
      );

    this.forwardedFrom = {
      channelId: fwdFrom.fromId.channelId,
      originalMessageId: fwdFrom.channelPost.toString(),
    };
  }

  getReactionsFromMessage(message: Api.Message): ReactionFromMessageDto[] {
    const reactions: ReactionFromMessageDto[] = [];
    const reactionsCount: Api.ReactionCount[] | undefined =
      message.reactions?.results;

    if (reactionsCount)
      for (const reactionCount of reactionsCount) {
        reactions.push(new ReactionFromMessageDto(reactionCount));
      }

    return reactions;
  }
}

export class GetMessageHistoryOfChannelByChannelIdSuccessResponseDto
  implements GetMessageHistoryOfChannelByChannelIdSuccessResponse
{
  id: number;
  type: GetMessageHistoryOfChannelByChannelIdSuccessResponse_MessageType;
  text: string;
  reactions: ReactionFromMessage[];
  forwardedFrom?: ForwardedFromDto;
}

export class GetMessageHistoryOfChannelByChannelIdResponseDto
  implements GetMessageHistoryOfChannelByChannelIdResponse
{
  error?: GetMessageHistoryOfChannelByChannelIdErrorResponseDto;
  success?: MessagesHistoryOfChannelByChannelIdSuccessResponse;
}

export class ForwardedFromOutputDto {
  channelId: bigInt.BigInteger;
  originalMessageId: string;
}

export class ForwardedFromDto implements ForwardedFrom {
  channelUsername: string;
  originalMessageId: string;
}
