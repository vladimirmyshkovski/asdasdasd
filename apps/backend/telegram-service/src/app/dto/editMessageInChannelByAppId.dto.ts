import {
  EditMessageInChannelByAppIdRequest,
  EditMessageInChannelByAppIdResponse,
  EditMessageInChannelByAppIdErrorResponse,
  EditMessageInChannelByAppIdSuccessResponse,
  EditMessageInChannelByAppIdErrorResponse_ErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';
import { ChannelErrors } from './errorTypes';

export class EditMessageInChannelByAppIdRequestDto
  implements EditMessageInChannelByAppIdRequest
{
  appId: string;
  channelId: string;
  messageId: number;
  newMessage?: string;
  newFileUrl?: string;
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

type EditMessageInChannelByAppIdErrorsMap = {
  [key: string]: EditMessageInChannelByAppIdErrorResponse_ErrorCode;
};

export class EditMessageInChannelByAppIdErrors
  implements ChannelErrors<EditMessageInChannelByAppIdErrorResponse_ErrorCode>
{
  getChannelInfoErrors: EditMessageInChannelByAppIdErrorsMap = {
    UNRECOGNIZED:
      EditMessageInChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      EditMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      EditMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
    MESSAGE_ID_INVALID:
      EditMessageInChannelByAppIdErrorResponse_ErrorCode.MESSAGE_IS_NOT_EXISTS,
    MESSAGE_NOT_MODIFIED:
      EditMessageInChannelByAppIdErrorResponse_ErrorCode.MESSAGE_IS_NOT_MODIFIED,
    WRONG_FILE_URL:
      EditMessageInChannelByAppIdErrorResponse_ErrorCode.WRONG_FILE_URL,
    MEDIA_GROUPED_INVALID:
      EditMessageInChannelByAppIdErrorResponse_ErrorCode.CAN_NOT_CHANGE_ON_THIS_FILE,
  };

  getErrorValue(
    key: string,
  ): EditMessageInChannelByAppIdErrorResponse_ErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
