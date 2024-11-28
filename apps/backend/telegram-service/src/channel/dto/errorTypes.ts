import { TelegramChannelServiceErrorCode } from '@kvads/proto/dist/target/telegram/channel.pb';

type ErrorsMap = {
  [key: string]: TelegramChannelServiceErrorCode;
};

export abstract class ChannelErrors {
  public static readonly getErrors: ErrorsMap = {
    UNRECOGNIZED: TelegramChannelServiceErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      TelegramChannelServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXISTS,
    TELEGRAM_CHANNEL_DOES_NOT_EXIST:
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
    MESSAGE_ID_INVALID: TelegramChannelServiceErrorCode.MESSAGE_DOES_NOT_EXIST,
    MSG_ID_INVALID: TelegramChannelServiceErrorCode.MESSAGE_DOES_NOT_EXIST,
    MESSAGE_NOT_HAS_FILE: TelegramChannelServiceErrorCode.MESSAGE_NOT_HAS_FILE,
    CHANNEL_NOT_HAS_PHOTO:
      TelegramChannelServiceErrorCode.CHANNEL_NOT_HAS_PHOTO,
    IS_NOT_GROUP: TelegramChannelServiceErrorCode.IS_NOT_GROUP,
    NEED_MESSAGE_ID: TelegramChannelServiceErrorCode.NEED_MESSAGE_ID,
    IS_SERVICE_MESSAGE: TelegramChannelServiceErrorCode.IS_SERVICE_MESSAGE,
    PHOTO_NOT_HAS_PROGRESSIVE_FORMAT:
      TelegramChannelServiceErrorCode.PHOTO_NOT_HAS_PROGRESSIVE_FORMAT,
    USERNAME_OCCUPIED: TelegramChannelServiceErrorCode.USERNAME_OCCUPIED,
    USERNAME_INVALID: TelegramChannelServiceErrorCode.USERNAME_INVALID,
    USERNAME_PURCHASE_AVAILABLE:
      TelegramChannelServiceErrorCode.USERNAME_PURCHASE_AVAILABLE,
    NO_PINNED_MESSAGE: TelegramChannelServiceErrorCode.NO_PINNED_MESSAGE,
  };

  public static keys: string[] = Object.keys(ChannelErrors.getErrors);

  static getErrorValue(key: string): TelegramChannelServiceErrorCode {
    if (ChannelErrors.keys.includes(key)) return ChannelErrors.getErrors[key];
    else return ChannelErrors.getErrors['UNRECOGNIZED'];
  }

  static handleError(errorMessage: string): TelegramChannelServiceErrorCode {
    for (const key in ChannelErrors.getErrors) {
      if (errorMessage.includes(key)) {
        return ChannelErrors.getErrorValue(key);
      }
    }
    return TelegramChannelServiceErrorCode.UNRECOGNIZED;
  }
}

export class ChannelError {
  code: TelegramChannelServiceErrorCode;
  message: string;
}
