import {
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  DeleteMessagesFromChannelByAppIdErrorResponse,
  DeleteMessagesFromChannelByAppIdSuccessResponse,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';
import { ChannelErrors } from './errorTypes';
import { TelegramAppService } from '../app.service';

export class DeleteMessagesFromChannelByAppIdRequestDto
  implements DeleteMessagesFromChannelByAppIdRequest
{
  postId: string;
  messageIds: number[];
}

export class DeleteMessagesFromChannelByAppIdErrorResponseDto
  implements DeleteMessagesFromChannelByAppIdErrorResponse
{
  code: TelegramAppServiceErrorCode;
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
  [key: string]: TelegramAppServiceErrorCode;
};

export class DeleteMessagesFromChannelByAppIdErrors
  implements ChannelErrors<TelegramAppServiceErrorCode>
{
  getChannelInfoErrors: DeleteMessagesFromChannelByAppIdErrorsMap = {
    UNRECOGNIZED: TelegramAppServiceErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      TelegramAppServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXISTS,
    MESSAGE_ID_INVALID: TelegramAppServiceErrorCode.MESSAGE_ID_INVALID,
    MESSAGE_DELETE_FORBIDDEN:
      TelegramAppServiceErrorCode.MESSAGE_DELETE_FORBIDDEN,
  };

  getErrorValue(key: string): TelegramAppServiceErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
