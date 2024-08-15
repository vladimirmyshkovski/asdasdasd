import { TelegramAppServiceErrorCode } from '@kvads/proto/dist/target/telegram/app.pb';

import { Api, TelegramClient } from 'telegram';
import { ReactionFromMessageDto } from './reactionsFromMessages.dto';

export class GetMessageHistoryOfChannelByAppIdInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  limit: number;
  offset: number;
}
import { ChannelErrors } from './errorTypes';

export class GetMessageHistoryOfChannelByAppIdRequestDto {
  limit: number;
  offset: number;
  channelId: string;
}

export class GetMessageHistoryOfChannelByAppIdErrorResponseDto {
  code: TelegramAppServiceErrorCode;
  message: string;
}

enum GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType {
  REGULAR,
  SERVICE,
}

export class GetMessageHistoryOfChannelByAppIdSuccessResponseDto {
  id: number;
  type: GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType;
  text: string;
  reactions: ReactionFromMessageDto[];

  constructor(message: Api.TypeMessage) {
    this.id = message.id;
    if (message.className == 'Message') {
      this.setType(
        GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType.REGULAR,
      );
      this.setText(message.message);
      this.setReactions(this.getReactionsFromMessage(message));
    } else if (message.className == 'MessageService') {
      this.setType(
        GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType.SERVICE,
      );
      this.setText(message.action.className.replace('MessageAction', ''));
      this.setReactions([]);
    }
  }

  setText(text: string) {
    if (text == null) throw new Error('text can not be null');
    this.text = text;
  }

  setType(type: GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType) {
    if (type == null) throw new Error('type can not be null');
    this.type = type;
  }

  setReactions(reactions: ReactionFromMessageDto[]) {
    if (reactions == null) throw new Error('reactions can not be null');
    this.reactions = reactions;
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

export class MessagesHistoryOfChannelByAppIdSuccessResponse {
  messages: GetMessageHistoryOfChannelByAppIdSuccessResponseDto[];
}

export class GetMessageHistoryOfChannelByAppIdResponseDto {
  success?: MessagesHistoryOfChannelByAppIdSuccessResponse;
  error?: GetMessageHistoryOfChannelByAppIdErrorResponseDto;
}

type GetMessageHistoryOfChannelByAppIdErrorsMap = {
  [key: string]: TelegramAppServiceErrorCode;
};

export class GetMessageHistoryOfChannelByAppIdErrors
  implements ChannelErrors<TelegramAppServiceErrorCode>
{
  getChannelInfoErrors: GetMessageHistoryOfChannelByAppIdErrorsMap = {
    UNRECOGNIZED: TelegramAppServiceErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      TelegramAppServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXISTS,
  };

  getErrorValue(key: string): TelegramAppServiceErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
