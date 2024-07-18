import {
  RestoreMessagesByPostIdErrorResponse,
  RestoreMessagesByPostIdErrorResponse_ErrorCode,
  RestoreMessagesByPostIdRequest,
  RestoreMessagesByPostIdResponse,
  RestoreMessagesByPostIdSuccessResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';
import { ChannelErrors } from './errorTypes';

export class RestoreMessagesByPostIdRequestDto
  implements RestoreMessagesByPostIdRequest
{
  content: string;
  postId: string;
}

export class RestoreMessagesByPostIdSuccessResponseDto
  implements RestoreMessagesByPostIdSuccessResponse
{
  postId: string;
}

export class RestoreMessagesByPostIdErrorResponseDto
  implements RestoreMessagesByPostIdErrorResponse
{
  code: RestoreMessagesByPostIdErrorResponse_ErrorCode;
  message: string;
}

export class RestoreMessagesByPostIdResponseDto
  implements RestoreMessagesByPostIdResponse
{
  success?: RestoreMessagesByPostIdSuccessResponseDto;
  error?: RestoreMessagesByPostIdErrorResponseDto;
}

type RestoreMessagesByPostIdErrorsMap = {
  [key: string]: RestoreMessagesByPostIdErrorResponse_ErrorCode;
};

export class RestoreMessagesByPostIdErrors
  implements ChannelErrors<RestoreMessagesByPostIdErrorResponse_ErrorCode>
{
  getChannelInfoErrors: RestoreMessagesByPostIdErrorsMap = {
    UNRECOGNIZED: RestoreMessagesByPostIdErrorResponse_ErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      RestoreMessagesByPostIdErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      RestoreMessagesByPostIdErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
  };

  getErrorValue(key: string): RestoreMessagesByPostIdErrorResponse_ErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
