import { message } from 'telegram/client';
import {
  GetMessageHistoryOfChannelByAppIdRequest,
  GetMessageHistoryOfChannelByAppIdResponse,
  GetMessageHistoryOfChannelByAppIdErrorResponse,
  GetMessageHistoryOfChannelByAppIdSuccessResponse,
  GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode,
  MessagesHistoryOfChannelByAppIdSuccessResponse,
  GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType,
} from '../app.pb';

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

export class GetMessageHistoryOfChannelByAppIdRequestDto
  implements GetMessageHistoryOfChannelByAppIdRequest
{
  limit: number;
  offset: number;
  appId: string;
  channelId: string;
}

export class GetMessageHistoryOfChannelByAppIdErrorResponseDto
  implements GetMessageHistoryOfChannelByAppIdErrorResponse
{
  code: GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode;
  message: string;
}

export class GetMessageHistoryOfChannelByAppIdSuccessResponseDto
  implements GetMessageHistoryOfChannelByAppIdSuccessResponse
{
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

export class GetMessageHistoryOfChannelByAppIdResponseDto
  implements GetMessageHistoryOfChannelByAppIdResponse
{
  error?: GetMessageHistoryOfChannelByAppIdErrorResponseDto;
  success?: MessagesHistoryOfChannelByAppIdSuccessResponse;
}

type GetMessageHistoryOfChannelByAppIdErrorsMap = {
  [key: string]: GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode;
};

export class GetMessageHistoryOfChannelByAppIdErrors
  implements
    ChannelErrors<GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode>
{
  getChannelInfoErrors: GetMessageHistoryOfChannelByAppIdErrorsMap = {
    UNRECOGNIZED:
      GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
  };

  getErrorValue(
    key: string,
  ): GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
