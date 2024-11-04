import {
  GetMessageHistoryOfChannelByChannelIdRequest,
  GetMessageHistoryOfChannelResponse,
  GetMessageHistoryOfChannelSuccessResponse,
  GetMessageHistoryOfChannelSuccessResponse_MessageType,
  MessagesHistoryOfChannelSuccessResponse,
  ReactionFromMessage,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import {
  ForwardedFromDto,
  GetMessageHistoryOfChannelErrorResponseDto,
} from './getMessageHistoryOfChannel.dto';

export class GetMessageHistoryOfChannelByChannelIdRequestDto
  implements GetMessageHistoryOfChannelByChannelIdRequest
{
  limit: number;
  offset: number;
  channelId: string;
}

export class GetMessageHistoryOfChannelByChannelIdSuccessResponseDto
  implements GetMessageHistoryOfChannelSuccessResponse
{
  id: number;
  type: GetMessageHistoryOfChannelSuccessResponse_MessageType;
  text: string;
  reactions: ReactionFromMessage[];
  forwardedFrom?: ForwardedFromDto;
}

export class GetMessageHistoryOfChannelByChannelIdResponseDto
  implements GetMessageHistoryOfChannelResponse
{
  error?: GetMessageHistoryOfChannelErrorResponseDto;
  success?: MessagesHistoryOfChannelSuccessResponse;
}
