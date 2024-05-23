import {
  SendMessageInChannelByAppIdRequest,
  SendMessageInChannelByAppIdResponse,
  SendMessageInChannelByAppIdErrorResponse,
  SendMessageInChannelByAppIdSuccessResponse,
  SendMessageInChannelByAppIdErrorResponse_ErrorCode,
} from '../app.pb';
import { ChannelErrors } from './errorTypes';

export class SendMessageInChannelByAppIdRequestDto
  implements SendMessageInChannelByAppIdRequest
{
  appId: string;
  channelId: string;
  message: string;
}

export class SendMessageInChannelByAppIdErrorResponseDto
  implements SendMessageInChannelByAppIdErrorResponse
{
  code: SendMessageInChannelByAppIdErrorResponse_ErrorCode;
  message: string;
}

export class SendMessageInChannelByAppIdSuccessResponseDto
  implements SendMessageInChannelByAppIdSuccessResponse
{
  appId: string;
  channelId: string;
}

export class SendMessageInChannelByAppIdResponseDto
  implements SendMessageInChannelByAppIdResponse
{
  error?: SendMessageInChannelByAppIdErrorResponseDto;
  success?: SendMessageInChannelByAppIdSuccessResponseDto;
}

type SendMessageInChannelByAppIdErrorsMap = {
  [key: string]: SendMessageInChannelByAppIdErrorResponse_ErrorCode;
};

export class SendMessageInChannelByAppIdErrors
  implements ChannelErrors<SendMessageInChannelByAppIdErrorResponse_ErrorCode>
{
  getChannelInfoErrors: SendMessageInChannelByAppIdErrorsMap = {
    UNRECOGNIZED:
      SendMessageInChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
  };

  getErrorValue(
    key: string,
  ): SendMessageInChannelByAppIdErrorResponse_ErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
