import {
  EditMessageInChannelByAppIdRequest,
  EditMessageInChannelByAppIdResponse,
  EditMessageInChannelByAppIdErrorResponse,
  EditMessageInChannelByAppIdSuccessResponse,
  EditMessageInChannelByAppIdErrorResponse_ErrorCode,
} from '../app.pb';

export class EditMessageInChannelByAppIdRequestDto
  implements EditMessageInChannelByAppIdRequest
{
  appId: string;
  channelId: string;
  messageId: number;
  newMessage: string;
}

export class EditMessageInChannelByAppIdErrorResponseDto
  implements EditMessageInChannelByAppIdErrorResponse
{
  code: EditMessageInChannelByAppIdErrorResponse_ErrorCode;
  message: string;
}

export class EditMessageInChannelByAppIdSuccessResponseDto
  implements EditMessageInChannelByAppIdSuccessResponse
{
  appId: string;
  channelId: string;
}

export class EditMessageInChannelByAppIdResponseDto
  implements EditMessageInChannelByAppIdResponse
{
  error?: EditMessageInChannelByAppIdErrorResponseDto;
  success?: EditMessageInChannelByAppIdSuccessResponseDto;
}
