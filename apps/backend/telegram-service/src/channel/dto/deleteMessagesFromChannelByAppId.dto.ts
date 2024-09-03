import {
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  DeleteMessagesFromChannelByAppIdErrorResponse,
  DeleteMessagesFromChannelByAppIdSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';

export class DeleteMessagesFromChannelByAppIdRequestDto
  implements DeleteMessagesFromChannelByAppIdRequest {
  channelId: string;
  messageIds: number[];
}

export class DeleteMessagesFromChannelByAppIdErrorResponseDto
  implements DeleteMessagesFromChannelByAppIdErrorResponse {
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class DeleteMessagesFromChannelByAppIdSuccessResponseDto
  implements DeleteMessagesFromChannelByAppIdSuccessResponse {
  deletedAmount: number;
}

export class DeleteMessagesFromChannelByAppIdResponseDto
  implements DeleteMessagesFromChannelByAppIdResponse {
  error?: DeleteMessagesFromChannelByAppIdErrorResponseDto;
  success?: DeleteMessagesFromChannelByAppIdSuccessResponseDto;
}
