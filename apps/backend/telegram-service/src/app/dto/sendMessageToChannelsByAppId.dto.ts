import { TelegramClient } from 'telegram/client/TelegramClient';
import {
  SendMessageInChannelByAppIdRequest,
  SendMessageInChannelByAppIdResponse,
  SendMessageInChannelByAppIdErrorResponse,
  SendMessageInChannelByAppIdSuccessResponse,
  FileRequest,
  TelegramAppServiceErrorCode,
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
    this.channelId = request.channelId;
    this.files =
      request.files == undefined
        ? []
        : request.files.map((file) => new FileRequestDto(file));
  }

  files: FileRequestDto[];
  channelId: string;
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
  code: TelegramAppServiceErrorCode;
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
  [key: string]: TelegramAppServiceErrorCode;
};

export class SendMessageInChannelByAppIdErrors
  implements ChannelErrors<TelegramAppServiceErrorCode>
{
  getChannelInfoErrors: SendMessageInChannelByAppIdErrorsMap = {
    UNRECOGNIZED: TelegramAppServiceErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      TelegramAppServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXISTS,
    FILE_IS_TOO_BIG: TelegramAppServiceErrorCode.FILE_IS_TOO_BIG,
    FILE_PART_TOO_BIG: TelegramAppServiceErrorCode.FILE_IS_TOO_BIG,
    CAN_NOT_GROUP_DIFFERENT_FILES:
      TelegramAppServiceErrorCode.CAN_NOT_GROUP_DIFFERENT_FILES,
    WRONG_FILE_URL: TelegramAppServiceErrorCode.WRONG_FILE_URL,
    CAN_NOT_SEND_EMPTY_FILE:
      TelegramAppServiceErrorCode.CAN_NOT_SEND_EMPTY_FILE,
  };

  getErrorValue(key: string): TelegramAppServiceErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
