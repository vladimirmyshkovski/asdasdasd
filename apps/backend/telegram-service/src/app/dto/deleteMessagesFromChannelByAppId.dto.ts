import {
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  DeleteMessagesFromChannelByAppIdErrorResponse,
  DeleteMessagesFromChannelByAppIdSuccessResponse,
  DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';
import { ChannelErrors } from './errorTypes';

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

type DeleteMessagesFromChannelByAppIdErrorsMap = {
  [key: string]: DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode;
};

export class DeleteMessagesFromChannelByAppIdErrors
  implements
    ChannelErrors<DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode>
{
  getChannelInfoErrors: DeleteMessagesFromChannelByAppIdErrorsMap = {
    UNRECOGNIZED:
      DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
    MESSAGE_ID_INVALID:
      DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode.MESSAGE_ID_INVALID,
    MESSAGE_DELETE_FORBIDDEN:
      DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode.MESSAGE_DELETE_FORBIDDEN,
  };

  getErrorValue(
    key: string,
  ): DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
