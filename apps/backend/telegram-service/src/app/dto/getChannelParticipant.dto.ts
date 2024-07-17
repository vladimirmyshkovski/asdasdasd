import { TelegramClient } from 'telegram/client/TelegramClient';
import {
  GetChannelParticipantErrorResponse_ErrorCode,
  GetChannelParticipantSuccessResponse,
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
  [key: string]: GetChannelParticipantErrorResponse_ErrorCode;
};

export class GetChannelParticipantErrors
  implements ChannelErrors<GetChannelParticipantErrorResponse_ErrorCode>
{
  getChannelParticipantErrors: GetChannelParticipantErrorsMap = {
    UNRECOGNIZED: GetChannelParticipantErrorResponse_ErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      GetChannelParticipantErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      GetChannelParticipantErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
    USERNAME_NOT_OCCUPIED:
      GetChannelParticipantErrorResponse_ErrorCode.USER_IS_NOT_EXISTS,
    USER_NOT_PARTICIPANT:
      GetChannelParticipantErrorResponse_ErrorCode.USER_IS_NOT_PARTICIPANT,
    CHAT_ADMIN_REQUIRED:
      GetChannelParticipantErrorResponse_ErrorCode.CHAT_ADMIN_REQUIRED,
  };

  getErrorValue(key: string): GetChannelParticipantErrorResponse_ErrorCode {
    return this.getChannelParticipantErrors[key];
  }
}
