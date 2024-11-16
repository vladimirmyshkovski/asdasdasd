import { Api, TelegramClient } from 'telegram';
import {
  DownloadFileFromMessageErrorResponse,
  DownloadFileFromMessageRequest,
  DownloadFileFromMessageResponse,
  DownloadFileFromMessageSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import * as bigInt from 'big-integer';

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
  fileLocation: GetFileLocationOutputDto;
}

export class GetFileLocationOutputDto {
  size: bigInt.BigInteger;
  location: Api.TypeInputFileLocation;
}

export class GetFileOutputDto {
  constructor(mimeType: string, mtime: number, bytes: Buffer) {
    this.setMimeType(mimeType);
    this.setModificationTime(mtime);
    this.setBuffer(bytes);
  }

  mimeType: string;
  modificationTime: number;
  buffer: Buffer;

  setMimeType(mimeType: string) {
    this.mimeType = mimeType;
  }

  setModificationTime(mtime: number) {
    this.modificationTime = mtime;
  }

  setBuffer(bytes: Buffer) {
    this.buffer = bytes;
  }

  static getMimeTypeFromTypeContainer(fileTypeContainer: {
    typeFileType: Api.storage.TypeFileType;
    typeMessageMedia: Api.TypeMessageMedia;
  }) {
    if (fileTypeContainer.typeFileType.className == 'storage.FilePartial') {
      if (fileTypeContainer.typeMessageMedia.className == 'MessageMediaPhoto')
        throw new Error('can not take mime type from MessageMediaPhoto');
      else if (
        fileTypeContainer.typeMessageMedia.className ==
          'MessageMediaDocument' &&
        fileTypeContainer.typeMessageMedia.document &&
        fileTypeContainer.typeMessageMedia.document.className == 'Document'
      )
        return fileTypeContainer.typeMessageMedia.document.mimeType;
      else
        throw new Error(
          fileTypeContainer.typeMessageMedia.className + ' not realized',
        );
    } else if (fileTypeContainer.typeFileType.className == 'storage.FileJpeg')
      return 'image/jpeg';
    else if (fileTypeContainer.typeFileType.className == 'storage.FilePng')
      return 'image/png';
    else if (fileTypeContainer.typeFileType.className == 'storage.FileGif')
      return 'image/gif';
    else if (fileTypeContainer.typeFileType.className == 'storage.FileWebp')
      return 'image/webp';
    else
      throw new Error(
        fileTypeContainer.typeFileType.className + ' not realized',
      );
  }
}
