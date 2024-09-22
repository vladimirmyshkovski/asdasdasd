import { TelegramChannelServiceErrorCode } from '@kvads/proto/dist/target/telegram/channel.pb';

type ErrorsMap = {
  [key: string]: TelegramChannelServiceErrorCode;
};

export class ChannelErrors {
  getErrors: ErrorsMap = {
    UNRECOGNIZED: TelegramChannelServiceErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      TelegramChannelServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXISTS,
    TELEGRAM_CHANNEL_ALREADY_EXISTS:
      TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_ALREADY_EXISTS,
    FILE_IS_TOO_BIG: TelegramChannelServiceErrorCode.FILE_IS_TOO_BIG,
    FILE_PART_TOO_BIG: TelegramChannelServiceErrorCode.FILE_IS_TOO_BIG,
    CAN_NOT_GROUP_DIFFERENT_FILES:
      TelegramChannelServiceErrorCode.CAN_NOT_GROUP_DIFFERENT_FILES,
    MEDIA_GROUPED_INVALID:
      TelegramChannelServiceErrorCode.CAN_NOT_GROUP_DIFFERENT_FILES,
    WRONG_FILE_URL: TelegramChannelServiceErrorCode.WRONG_FILE_URL,
    CAN_NOT_SEND_EMPTY_FILE:
      TelegramChannelServiceErrorCode.CAN_NOT_SEND_EMPTY_FILE,
    CAN_NOT_ADD_FILE_WHILE_EDITING:
      TelegramChannelServiceErrorCode.CAN_NOT_ADD_FILE_WHILE_EDITING,
    CAN_NOT_DELETE_FILE_WHILE_EDITING:
      TelegramChannelServiceErrorCode.CAN_NOT_DELETE_FILE_WHILE_EDITING,
    EMOJI_NOT_SUPPOTED: TelegramChannelServiceErrorCode.EMOJI_NOT_SUPPOTED,
    CHANNEL_PRIVATE: TelegramChannelServiceErrorCode.CHANNEL_PRIVATE,
    USER_CREATOR: TelegramChannelServiceErrorCode.USER_CREATOR,
    USER_ALREADY_PARTICIPANT:
      TelegramChannelServiceErrorCode.USER_ALREADY_PARTICIPANT,
    USER_NOT_PARTICIPANT: TelegramChannelServiceErrorCode.USER_NOT_PARTICIPANT,
  };

  getErrorValue(key: string): TelegramChannelServiceErrorCode {
    return this.getErrors[key];
  }

  handleError(errorMessage: string): TelegramChannelServiceErrorCode {
    for (const key in this.getErrors) {
      if (errorMessage.includes(key)) {
        return this.getErrorValue(key);
      }
    }
    return TelegramChannelServiceErrorCode.UNRECOGNIZED;
  }
}

export class ChannelError {
  code: TelegramChannelServiceErrorCode;
  message: string;
}
