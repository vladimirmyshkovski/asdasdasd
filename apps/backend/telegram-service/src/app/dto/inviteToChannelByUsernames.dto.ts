import { InviteToChannelByUsernamesErrorResponse_ErrorCode } from '@kvads/proto/dist/target/telegram/app.pb';
import { ChannelErrors } from './errorTypes';

type InviteToChannelByUsernamesErrorsMap = {
  [key: string]: InviteToChannelByUsernamesErrorResponse_ErrorCode;
};

export class InviteToChannelByUsernamesErrors
  implements ChannelErrors<InviteToChannelByUsernamesErrorResponse_ErrorCode>
{
  inviteToChannelByUsernamesErrors: InviteToChannelByUsernamesErrorsMap = {
    UNRECOGNIZED:
      InviteToChannelByUsernamesErrorResponse_ErrorCode.UNRECOGNIZED,
    USERNAME_NOT_OCCUPIED:
      InviteToChannelByUsernamesErrorResponse_ErrorCode.USER_IS_NOT_EXISTS,
    TELEGRAM_APP_IS_NOT_EXISTS:
      InviteToChannelByUsernamesErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      InviteToChannelByUsernamesErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
  };

  getErrorValue(
    key: string,
  ): InviteToChannelByUsernamesErrorResponse_ErrorCode {
    return this.inviteToChannelByUsernamesErrors[key];
  }
}
