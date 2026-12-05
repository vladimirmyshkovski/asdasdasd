import {
  GetMessageHistoryOfChannelByChannelIdRequest,
  GetMessageHistoryOfChannelResponse,
  MessageOfChannel,
  MessageOfChannel_MessageType,
  GetMessagesHistoryOfChannelSuccessResponse,
  ReactionFromMessage,
} from '@kvads/proto/target/telegram/channel.pb';
import {
  ForwardedFromDto,
  GetMessageHistoryOfChannelErrorResponseDto,
} from './getMessageHistoryOfChannel.dto';

export class GetMessageHistoryOfChannelByChannelIdRequestDto implements GetMessageHistoryOfChannelByChannelIdRequest {
  limit: number;
  offset: number;
  channelId: string;
  organizationId: string;
}

export class GetMessageHistoryOfChannelByChannelIdSuccessResponseDto implements MessageOfChannel {
  hasMedia: boolean;
  groupedId?: string | undefined;
  id: number;
  type: MessageOfChannel_MessageType;
  text: string;
  reactions: ReactionFromMessage[];
  forwardedFrom?: ForwardedFromDto;
}

export class GetMessageHistoryOfChannelByChannelIdResponseDto implements GetMessageHistoryOfChannelResponse {
  error?: GetMessageHistoryOfChannelErrorResponseDto;
  success?: GetMessagesHistoryOfChannelSuccessResponse;
}
