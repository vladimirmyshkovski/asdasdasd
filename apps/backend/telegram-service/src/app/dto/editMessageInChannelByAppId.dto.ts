import { TelegramAppServiceErrorCode } from '@kvads/proto/dist/target/telegram/app.pb';
import { ChannelErrors } from './errorTypes';

export class EditMessageInChannelByAppIdRequestDto {
  channelId: string;
  messageId: number;
  newMessage?: string;
  newFileUrl?: string;
}

export class EditMessageInChannelByAppIdErrorResponseDto {
  code: TelegramAppServiceErrorCode;
  message: string;
}

export class EditMessageInChannelByAppIdSuccessResponseDto {
  appId: string;
  channelId: string;
}

export class EditMessageInChannelByAppIdResponseDto {
  error?: EditMessageInChannelByAppIdErrorResponseDto;
  success?: EditMessageInChannelByAppIdSuccessResponseDto;
}

type EditMessageInChannelByAppIdErrorsMap = {
  [key: string]: TelegramAppServiceErrorCode;
};

export class EditMessageInChannelByAppIdErrors
  implements ChannelErrors<TelegramAppServiceErrorCode>
{
  getChannelInfoErrors: EditMessageInChannelByAppIdErrorsMap = {
    UNRECOGNIZED: TelegramAppServiceErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      TelegramAppServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXISTS,
    MESSAGE_ID_INVALID: TelegramAppServiceErrorCode.MESSAGE_IS_NOT_EXISTS,
    MESSAGE_NOT_MODIFIED: TelegramAppServiceErrorCode.MESSAGE_IS_NOT_MODIFIED,
    WRONG_FILE_URL: TelegramAppServiceErrorCode.WRONG_FILE_URL,
    MEDIA_GROUPED_INVALID:
      TelegramAppServiceErrorCode.CAN_NOT_CHANGE_ON_THIS_FILE,
  };

  getErrorValue(key: string): TelegramAppServiceErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
