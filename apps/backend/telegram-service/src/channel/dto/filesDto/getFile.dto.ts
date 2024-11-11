import { Api, TelegramClient } from 'telegram';
import {
  DownloadFileFromMessageErrorResponse,
  DownloadFileFromMessageRequest,
  DownloadFileFromMessageResponse,
  DownloadFileFromMessageSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';

export class DownloadFileFromMessageRequestDto
  implements DownloadFileFromMessageRequest
{
  messageId: string;
  channelId: string;
}

export class DownloadFileFromMessageSuccessResponseDto
  implements DownloadFileFromMessageSuccessResponse
{
  downloadedFileUrl: string;
}

export class DownloadFileFromMessageErrorResponseDto
  implements DownloadFileFromMessageErrorResponse
{
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class DownloadFileFromMessageResponseDto
  implements DownloadFileFromMessageResponse
{
  error?: DownloadFileFromMessageErrorResponseDto;
  success?: DownloadFileFromMessageSuccessResponseDto;
}

export class GetFileInputDto {
  client: TelegramClient;
  media: Api.TypeMessageMedia;
}

export class GetFileOutputDto {
  constructor(type: Api.storage.TypeFileType, mtime: number, bytes: Buffer) {
    this.setMimeType(type);
    this.setModificationTime(mtime);
    this.setBuffer(bytes);
  }

  mimeType: string;
  modificationTime: number;
  buffer: Buffer;

  setMimeType(type: Api.storage.TypeFileType) {
    if (type.className == 'storage.FileJpeg') this.mimeType = 'image/jpg';
    else if (type.className == 'storage.FilePng') this.mimeType = 'image/png';
    else if (type.className == 'storage.FileGif') this.mimeType = 'image/gif';
    else if (type.className == 'storage.FileWebp')
      this.mimeType == 'image/webp';
    else throw new Error('UNKNOWN_FILE_TYPE');
  }

  setModificationTime(mtime: number) {
    this.modificationTime = mtime;
  }

  setBuffer(bytes: Buffer) {
    this.buffer = bytes;
  }
}
