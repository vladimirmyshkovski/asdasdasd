import { TelegramClient } from 'telegram/client/TelegramClient';
import {
  SendMessageInChannelByAppIdRequest,
  SendMessageInChannelByAppIdResponse,
  SendMessageInChannelByAppIdErrorResponse,
  SendMessageInChannelByAppIdSuccessResponse,
  SendMessageInChannelByAppIdErrorResponse_ErrorCode,
  FileRequest,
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
  constructor(request: SendMessageInChannelByAppIdRequest) {
    this.appId = request.appId;
    this.channelId = request.channelId;
    this.message = request.message;
    this.files =
      request.files == undefined
        ? []
        : request.files.map((file) => new FileRequestDto(file));
  }

  files: FileRequestDto[];
  appId: string;
  channelId: string;
  message: string;
}

export class FileRequestDto implements FileRequest {
  text: string;
  url: string;
  id: string;

  constructor(file: FileRequest) {
    this.text = file.text;
    this.url = file.url;
    this.id = file.id;
  }

  public equals(file: FileRequestDto): boolean {
    if (
      this.text.localeCompare(file.text) == 0 &&
      this.url.localeCompare(file.url) == 0 &&
      this.id.localeCompare(file.id) == 0
    )
      return true;
    else return false;
  }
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
}

export class SendMessageInChannelByAppIdOutputDto {
  url: string;
  groupedId?: string | undefined;
  singleMessageId?: number | undefined;
  fileIds: FileResponseDto[];
}

export class FileResponseDto {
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
