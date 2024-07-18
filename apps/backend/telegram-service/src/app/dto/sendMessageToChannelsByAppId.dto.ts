import { TelegramClient } from 'telegram/client/TelegramClient';
import {
  SendMessageInChannelByAppIdRequest,
  SendMessageInChannelByAppIdResponse,
  SendMessageInChannelByAppIdErrorResponse,
  SendMessageInChannelByAppIdSuccessResponse,
  SendMessageInChannelByAppIdErrorResponse_ErrorCode,
  FileRequest,
  FileResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';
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
  files: FileRequestDto[];
  appId: string;
  channelId: string;
  message: string;
}

export class FileRequestDto implements FileRequest {
  text: string;
  url: string;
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
  postId: string;
  url: string;
  fileIds: FileResponseDto[];
}

export class SendMessageInChannelByAppIdOutputDto {
  url: string;
  groupedId?: string | undefined;
  singleMessageId?: number | undefined;
  fileIds: FileResponseDto[];
}

export class FileResponseDto implements FileResponse {
  fileUrl: string;
  id: string;
  messageId: string;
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
    FILE_IS_TOO_BIG:
      SendMessageInChannelByAppIdErrorResponse_ErrorCode.FILE_IS_TOO_BIG,
    FILE_PART_TOO_BIG:
      SendMessageInChannelByAppIdErrorResponse_ErrorCode.FILE_IS_TOO_BIG,
    CAN_NOT_GROUP_DIFFERENT_FILES:
      SendMessageInChannelByAppIdErrorResponse_ErrorCode.CAN_NOT_GROUP_DIFFERENT_FILES,
    WRONG_FILE_URL:
      SendMessageInChannelByAppIdErrorResponse_ErrorCode.WRONG_FILE_URL,
    CAN_NOT_SEND_EMPTY_FILE:
      SendMessageInChannelByAppIdErrorResponse_ErrorCode.CAN_NOT_SEND_EMPTY_FILE,
  };

  getErrorValue(
    key: string,
  ): SendMessageInChannelByAppIdErrorResponse_ErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
