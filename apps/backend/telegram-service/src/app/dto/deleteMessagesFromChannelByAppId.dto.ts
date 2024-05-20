import {
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  DeleteMessagesFromChannelByAppIdErrorResponse,
  DeleteMessagesFromChannelByAppIdSuccessResponse,
  DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode,
} from '../app.pb';

export class DeleteMessagesFromChannelByAppIdRequestDto
  implements DeleteMessagesFromChannelByAppIdRequest
{
  appId: string;
  channelId: string;
  messageIds: number[];
}

export class DeleteMessagesFromChannelByAppIdErrorResponseDto
  implements DeleteMessagesFromChannelByAppIdErrorResponse
{
  code: DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode;
  message: string;
}

export class DeleteMessagesFromChannelByAppIdSuccessResponseDto
  implements DeleteMessagesFromChannelByAppIdSuccessResponse
{
  deletedAmount: number;
}

export class DeleteMessagesFromChannelByAppIdResponseDto
  implements DeleteMessagesFromChannelByAppIdResponse
{
  error?: DeleteMessagesFromChannelByAppIdErrorResponseDto;
  success?: DeleteMessagesFromChannelByAppIdSuccessResponseDto;
}
