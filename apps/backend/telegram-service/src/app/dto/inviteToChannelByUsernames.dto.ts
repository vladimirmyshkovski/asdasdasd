import { TelegramAppServiceErrorCode } from '@kvads/proto/dist/target/telegram/app.pb';
import { ChannelErrors } from './errorTypes';

type InviteToChannelByUsernamesErrorsMap = {
  [key: string]: TelegramAppServiceErrorCode;
};

export class InviteToChannelByUsernamesErrors
  implements ChannelErrors<TelegramAppServiceErrorCode>
{
  inviteToChannelByUsernamesErrors: InviteToChannelByUsernamesErrorsMap = {
    UNRECOGNIZED: TelegramAppServiceErrorCode.UNRECOGNIZED,
    USERNAME_NOT_OCCUPIED: TelegramAppServiceErrorCode.USER_DOES_NOT_EXISTS,
    TELEGRAM_APP_IS_NOT_EXISTS:
      TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      TelegramAppServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXISTS,
  };

  getErrorValue(key: string): TelegramAppServiceErrorCode {
    return this.inviteToChannelByUsernamesErrors[key];
  }
}
