import { TelegramClient } from 'telegram/client/TelegramClient';
import {
  SendMessageInChannelByChannelIdRequest,
  SendMessageInChannelByChannelIdResponse,
  SendMessageInChannelByChannelIdErrorResponse,
  SendMessageInChannelByChannelIdSuccessResponse,
  FileRequest,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';

export class SendMessageInChannelByChannelIdInputDto {
  client: TelegramClient;
  message: string;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
}

export class SendMessageInChannelByChannelIdRequestDto
  implements SendMessageInChannelByChannelIdRequest
{
  constructor(request: SendMessageInChannelByChannelIdRequest) {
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
  text?: string;
  url?: string;
  id: string;
  prev?: string | undefined;

  constructor(file: FileRequest) {
    this.text = file.text;
    this.url = file.url;
    this.id = file.id;
    this.prev = file.prev;
  }

  public IsTextEqual(text: string | undefined) {
    if (
      (!this.text && !text) ||
      (this.text && text && this.text.localeCompare(text) == 0)
    )
      return true;
    else return false;
  }

  public IsUrlEqual(url: string | undefined) {
    if (
      (!this.url && !url) ||
      (this.url && url && this.url.localeCompare(url) == 0)
    )
      return true;
    else return false;
  }

  public equals(file: FileRequestDto): boolean {
    if (
      this.IsTextEqual(file.text) &&
      this.IsUrlEqual(file.url) &&
      this.id.localeCompare(file.id) == 0
    )
      return true;
    else return false;
  }
}

export class SendMessageInChannelByChannelIdErrorResponseDto
  implements SendMessageInChannelByChannelIdErrorResponse
{
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class SendMessageInChannelByChannelIdSuccessResponseDto
  implements SendMessageInChannelByChannelIdSuccessResponse
{
  postId: string;
}

export class SendMessageInChannelByChannelIdOutputDto {
  url: string;
  groupedId?: string | undefined;
  fileIds: FileResponseDto[];
}

export class FileResponseDto {
  messageContentId: string;
  tgId: string;
}

export class SendMessageInChannelByChannelIdResponseDto
  implements SendMessageInChannelByChannelIdResponse
{
  error?: SendMessageInChannelByChannelIdErrorResponseDto;
  success?: SendMessageInChannelByChannelIdSuccessResponseDto;
}
