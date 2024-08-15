import { TelegramAppServiceErrorCode } from '@kvads/proto/dist/target/telegram/app.pb';
import { ChannelErrors } from './errorTypes';

export class DeleteMessagesFromChannelByAppIdRequestDto {
  postId: string;
  messageIds: number[];
}

export class DeleteMessagesFromChannelByAppIdErrorResponseDto {
  code: TelegramAppServiceErrorCode;
  message: string;
}

export class DeleteMessagesFromChannelByAppIdSuccessResponseDto {
  deletedAmount: number;
}

export class DeleteMessagesFromChannelByAppIdResponseDto {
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
