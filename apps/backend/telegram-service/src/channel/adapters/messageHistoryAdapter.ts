import { Api } from 'telegram';
import {
  ForwardedFromOutputDto,
  GetMessageHistoryOfChannelOutputDto,
  ReactionFromMessageDto,
} from '../dto';

import { GetMessageHistoryOfChannelSuccessResponse_MessageType } from '@kvads/proto/dist/target/telegram/channel.pb';
import { ReactionAdapter } from './reactionAdapter';

export class MessageHistoryAdapter {
  public static toForwardedFrom(
    fwdFrom: Api.MessageFwdHeader | undefined,
  ): ForwardedFromOutputDto | undefined {
    if (
      fwdFrom == null ||
      fwdFrom.channelPost == null ||
      fwdFrom.fromId == null ||
      fwdFrom.fromId.className != 'PeerChannel'
    )
      return undefined;

    return {
      channelId: fwdFrom.fromId.channelId,
      originalMessageId: fwdFrom.channelPost.toString(),
    };
  }

  public static getReactionsFromMessage(
    message: Api.Message,
  ): ReactionFromMessageDto[] {
    const reactions: ReactionFromMessageDto[] = [];
    const reactionsCount: Api.ReactionCount[] | undefined =
      message.reactions?.results;

    if (reactionsCount)
      for (const reactionCount of reactionsCount) {
        reactions.push(ReactionAdapter.toReactionFromMessageDto(reactionCount));
      }

    return reactions;
  }

  public static fromTgMessage(
    message: Api.TypeMessage,
  ): GetMessageHistoryOfChannelOutputDto {
    if (message.className == 'Message') {
      return {
        id: message.id,
        text: message.message,
        type: GetMessageHistoryOfChannelSuccessResponse_MessageType.REGULAR,
        reactions: MessageHistoryAdapter.getReactionsFromMessage(message),
        media: message.media,
        forwardedFrom: MessageHistoryAdapter.toForwardedFrom(message.fwdFrom),
        groupedId: message.groupedId ? message.groupedId.toString() : undefined,
      };
    } else if (message.className == 'MessageService') {
      return {
        id: message.id,
        text: message.action.className,
        type: GetMessageHistoryOfChannelSuccessResponse_MessageType.SERVICE,
        reactions: [],
        media: undefined,
        forwardedFrom: undefined,
      };
    } else throw new Error();
  }
}
