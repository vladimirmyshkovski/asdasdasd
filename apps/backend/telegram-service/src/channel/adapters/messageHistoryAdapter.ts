import { Api } from 'telegram';
import {
  ForwardedFromOutputDto,
  MessageOfChannelDto,
  MessageOfChannelOutputDto,
  ReactionFromMessageDto,
} from '../dto';

import { MessageOfChannel_MessageType } from '@kvads/proto/dist/target/telegram/channel.pb';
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
  ): MessageOfChannelOutputDto {
    if (message.className == 'Message') {
      return {
        id: message.id,
        text: message.message,
        type: MessageOfChannel_MessageType.REGULAR,
        reactions: MessageHistoryAdapter.getReactionsFromMessage(message),
        media: message.media,
        forwardedFrom: MessageHistoryAdapter.toForwardedFrom(message.fwdFrom),
        groupedId: message.groupedId ? message.groupedId.toString() : undefined,
      };
    } else if (message.className == 'MessageService') {
      return {
        id: message.id,
        text: message.action.className,
        type: MessageOfChannel_MessageType.SERVICE,
        reactions: [],
        media: undefined,
        forwardedFrom: undefined,
      };
    } else throw new Error();
  }

  public static fromMessageOutputDto(
    messageOutput: MessageOfChannelOutputDto,
  ): MessageOfChannelDto {
    const message: MessageOfChannelDto = {
      id: messageOutput.id,
      type: messageOutput.type,
      text: messageOutput.text,
      hasMedia: messageOutput.media != undefined ? true : false,
      reactions: messageOutput.reactions,
      groupedId: messageOutput.groupedId,
    };
    if (messageOutput.forwardedFrom) {
      // let channelUsername = 'dont have access';
      // try {
      //   const channel =
      //     await this.channelService.channelClient.getChannelInfo({
      //       client,
      //       channelId: messageOutput.forwardedFrom.channelId,
      //     });
      //   channelUsername = channel.username;
      // } catch (e) {
      //   channelUsername = this.baseService.helper.providerErrorsHandler({
      //     error: e,
      //   }).message;
      // }
      message.forwardedFrom = {
        originalMessageId: messageOutput.forwardedFrom.originalMessageId,
        channelUsername: messageOutput.forwardedFrom.channelId.toString(),
      };
    }
    return message;
  }
}
