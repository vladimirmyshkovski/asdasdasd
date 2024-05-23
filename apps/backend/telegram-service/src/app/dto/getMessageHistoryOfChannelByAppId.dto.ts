import { message } from 'telegram/client';
import {
  GetMessageHistoryOfChannelByAppIdRequest,
  GetMessageHistoryOfChannelByAppIdResponse,
  GetMessageHistoryOfChannelByAppIdErrorResponse,
  GetMessageHistoryOfChannelByAppIdSuccessResponse,
  GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode,
  MessagesHistoryOfChannelByAppIdSuccessResponse,
} from '../app.pb';

import { Api } from 'telegram';
import { ChannelErrors } from './errorTypes';

export class GetMessageHistoryOfChannelByAppIdRequestDto
  implements GetMessageHistoryOfChannelByAppIdRequest
{
  appId: string;
  channelId: string;
}

export class GetMessageHistoryOfChannelByAppIdErrorResponseDto
  implements GetMessageHistoryOfChannelByAppIdErrorResponse
{
  code: GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode;
  message: string;
}

export class GetMessageHistoryOfChannelByAppIdSuccessResponseDto
  implements GetMessageHistoryOfChannelByAppIdSuccessResponse
{
  id: number;
  text: string;

  constructor(message: Api.Message) {
    this.id = message.id;
    this.setText(message.message);
  }

  setText(text: string) {
    if (text == null) throw new Error('text can not be null');
    this.text = text;
  }
}

export class GetMessageHistoryOfChannelByAppIdResponseDto
  implements GetMessageHistoryOfChannelByAppIdResponse
{
  error?: GetMessageHistoryOfChannelByAppIdErrorResponseDto;
  success?: MessagesHistoryOfChannelByAppIdSuccessResponse;
}

type GetMessageHistoryOfChannelByAppIdErrorsMap = {
  [key: string]: GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode;
};

export class GetMessageHistoryOfChannelByAppIdErrors
  implements
    ChannelErrors<GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode>
{
  getChannelInfoErrors: GetMessageHistoryOfChannelByAppIdErrorsMap = {
    UNRECOGNIZED:
      GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
  };

  getErrorValue(
    key: string,
  ): GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
