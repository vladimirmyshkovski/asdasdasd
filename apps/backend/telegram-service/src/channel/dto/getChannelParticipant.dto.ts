import { TelegramClient } from 'telegram/client/TelegramClient';
import {
  GetChannelParticipantErrorResponse,
  GetChannelParticipantRequest,
  GetChannelParticipantResponse,
  GetChannelParticipantSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { Api } from 'telegram/tl/api';

export class GetChannelParticipantRequestDto
  implements GetChannelParticipantRequest
{
  channelId: string;
  username: string;
}

export class GetChannelParticipantSuccessResponseDto
  implements GetChannelParticipantSuccessResponse
{
  dateJoined: string;
}

export class GetChannelParticipantErrorResponseDto
  implements GetChannelParticipantErrorResponse
{
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class GetChannelParticipantResponseDto
  implements GetChannelParticipantResponse
{
  error?: GetChannelParticipantErrorResponseDto;
  success?: GetChannelParticipantSuccessResponseDto;
}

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
