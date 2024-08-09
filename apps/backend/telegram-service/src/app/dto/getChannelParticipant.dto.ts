import { TelegramClient } from 'telegram/client/TelegramClient';
import {
  GetChannelParticipantSuccessResponse,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';
import { Api } from 'telegram/tl/api';
import { ChannelErrors } from './errorTypes';

export class GetChannelParticipantInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  username: string;
}

export class GetChannelParticipantOutputDto
  implements GetChannelParticipantSuccessResponse
{
  constructor(participant: Api.ChannelParticipant) {
    this.setDateJoined(participant);
  }
  dateJoined: string;

  setDateJoined(participant: Api.ChannelParticipant) {
    //this.dateJoined = new Date(Date.now() - participant.date).toString();
    this.dateJoined = participant.date.toString(); //"1716396041"
    //this.dateJoined = Date.now().toString();     //"1716396989561"
  }

  getDateJoined(): string {
    return this.dateJoined;
  }
}

type GetChannelParticipantErrorsMap = {
  [key: string]: TelegramAppServiceErrorCode;
};

export class GetChannelParticipantErrors
  implements ChannelErrors<TelegramAppServiceErrorCode>
{
  getChannelParticipantErrors: GetChannelParticipantErrorsMap = {
    UNRECOGNIZED: TelegramAppServiceErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      TelegramAppServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXISTS,
    USERNAME_NOT_OCCUPIED: TelegramAppServiceErrorCode.USER_DOES_NOT_EXISTS,
    USER_NOT_PARTICIPANT: TelegramAppServiceErrorCode.USER_IS_NOT_PARTICIPANT,
    CHAT_ADMIN_REQUIRED: TelegramAppServiceErrorCode.CHAT_ADMIN_REQUIRED,
  };

  getErrorValue(key: string): TelegramAppServiceErrorCode {
    return this.getChannelParticipantErrors[key];
  }
}
