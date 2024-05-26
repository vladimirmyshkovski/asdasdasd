import { TelegramClient } from 'telegram/client/TelegramClient';
import {
  SendMessageInChannelByAppIdRequest,
  SendMessageInChannelByAppIdResponse,
  SendMessageInChannelByAppIdErrorResponse,
  SendMessageInChannelByAppIdSuccessResponse,
  SendMessageInChannelByAppIdErrorResponse_ErrorCode,
} from '../app.pb';
import { ChannelErrors } from './errorTypes';

export class SendMessageInChannelByAppIdInputDto {
  client: TelegramClient;
  message: string;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
}

export class SendMessageInChannelByAppIdRequestDto
  implements SendMessageInChannelByAppIdRequest
{
  appId: string;
  channelId: string;
  message: string;
}

export class SendMessageInChannelByAppIdErrorResponseDto
  implements SendMessageInChannelByAppIdErrorResponse
{
  code: SendMessageInChannelByAppIdErrorResponse_ErrorCode;
  message: string;
}

export class SendMessageInChannelByAppIdSuccessResponseDto
  implements SendMessageInChannelByAppIdSuccessResponse
{
  appId: string;
  channelId: string;
}

export class SendMessageInChannelByAppIdResponseDto
  implements SendMessageInChannelByAppIdResponse
{
  error?: SendMessageInChannelByAppIdErrorResponseDto;
  success?: SendMessageInChannelByAppIdSuccessResponseDto;
}

type SendMessageInChannelByAppIdErrorsMap = {
  [key: string]: SendMessageInChannelByAppIdErrorResponse_ErrorCode;
};

export class SendMessageInChannelByAppIdErrors
  implements ChannelErrors<SendMessageInChannelByAppIdErrorResponse_ErrorCode>
{
  getChannelInfoErrors: SendMessageInChannelByAppIdErrorsMap = {
    UNRECOGNIZED:
      SendMessageInChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      SendMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      SendMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
  };

  getErrorValue(
    key: string,
  ): SendMessageInChannelByAppIdErrorResponse_ErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
