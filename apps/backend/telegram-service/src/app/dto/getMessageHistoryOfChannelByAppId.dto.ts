import { message } from 'telegram/client';
import {
  GetMessageHistoryOfChannelByAppIdRequest,
  GetMessageHistoryOfChannelByAppIdResponse,
  GetMessageHistoryOfChannelByAppIdErrorResponse,
  GetMessageHistoryOfChannelByAppIdSuccessResponse,
  GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode,
  MessagesHistoryOfChannelByAppIdSuccessResponse,
} from '../app.pb';

import { Api } from 'telegram';
import { ReactionFromMessageDto } from './reactionsFromMessages.dto';

export class GetMessageHistoryOfChannelByAppIdRequestDto
  implements GetMessageHistoryOfChannelByAppIdRequest
{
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
  text: string;
  reactions: ReactionFromMessageDto[];

  constructor(message: Api.Message) {
    this.id = message.id;
    this.setText(message.message);
    this.setReactions(this.getReactionsFromMessage(message));
  }

  setText(text: string) {
    if (text == null) throw new Error('text can not be null');
    this.text = text;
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
