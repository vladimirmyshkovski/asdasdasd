import { imageSize } from 'image-size';
import { TelegramClient } from 'telegram/client/TelegramClient';
import { Api } from 'telegram/tl/api';
import { GetFullNameFromPath, getAllFileData } from '../../common/utils';
import { SendMessageInChannelByAppIdInputDto } from './sendMessageToChannelsByAppId.dto';
import { SendPhotoErrorResponse_ErrorCode } from '../app.pb';
import { ChannelErrors } from './errorTypes';

type MimeTypes = { [key: string]: string };

export class FileMetadata {
  private constructor(buffer: Buffer, path: string) {
    this.buffer = buffer;
    this.path = path;
    const sizes = imageSize(buffer);
    this.setWidth(sizes.width);
    this.setHeight(sizes.height);
    this.setMimeType(sizes.type);
    this.setFileName(GetFullNameFromPath(path));
  }

  public static CreateFileMetadata = async (
    path: string,
  ): Promise<FileMetadata> => {
    const buffer = await getAllFileData(path);
    return new FileMetadata(buffer, path);
  };

  setWidth(width: number | undefined) {
    if (width === undefined)
      throw new Error('FileMetadata::width can not be undefined');
    this.width = width;
  }

  setHeight(height: number | undefined) {
    if (height === undefined)
      throw new Error('FileMetadata::height can not be undefined');
    this.height = height;
  }

  setMimeType(type?: string | undefined) {
    if (type === undefined)
      throw new Error('FileMetadata::type can not be undefined');
    this.mimeType = FileMetadata.mimeTypes[type];
  }

  setFileName(fileName: string) {
    if (fileName === undefined)
      throw new Error('FileMetadata::fileName can not be undefined');
    this.fileName = fileName;
  }

  GetWidth(): number {
    return this.width;
  }

  GetHeight(): number {
    return this.height;
  }

  GetMimeType(): string {
    return this.mimeType;
  }

  GetFileName(): string {
    return this.fileName;
  }

  GetFileBuffer(): Buffer {
    return this.buffer;
  }

  GetFilePath(): string {
    return this.path;
  }

  private width: number;
  private height: number;
  private mimeType: string;
  private fileName: string;
  private buffer: Buffer;
  private path: string;

  static readonly mimeTypes: MimeTypes = {
    png: 'image/png',
    jpeg: 'image/jpeg',
    jpg: 'image/jpeg',
  };
}

export class GetDocumentInputDto {
  file: Api.InputFileBig;
  fileThumb?: Api.InputFile;
  name: string;
  dimensions: FileMetadata;
}

export class GetInputMediaUploadedPhoto {
  file: Api.InputFile;
}

export class GetInputFileDto {
  client: TelegramClient;
  buffer: Buffer;
  name: string;
}

export class GetInputFileBigDto {
  client: TelegramClient;
  buffer: Buffer;
  name: string;
}

export interface DocumentAttributes {
  getFileAttributes(fileMetadata: FileMetadata): Api.TypeDocumentAttribute[];
}

export class PhotoDocumentAttributes implements DocumentAttributes {
  getFileAttributes(fileMetadata: FileMetadata): Api.TypeDocumentAttribute[] {
    return [
      new Api.DocumentAttributeFilename({
        fileName: fileMetadata.GetFileName(),
      }),
      new Api.DocumentAttributeImageSize({
        w: fileMetadata.GetWidth(),
        h: fileMetadata.GetHeight(),
      }),
    ];
  }
}

export class GetInputMediaUploadedDocumentDto {
  file: Api.InputFileBig;
  fileThumb?: Api.InputFile;
  attributes: Api.TypeDocumentAttribute[];
  mimeType: string;
}

export class SendMediaDto {
  sendMessageInput: SendMessageInChannelByAppIdInputDto;
  inputMedia: Api.TypeInputMedia;
}

export class GetInputPhotoDto {
  client: TelegramClient;
  path: string;
}

export class GetInputPreviewDto {
  client: TelegramClient;
  path?: string;
}

export class SendPhotoDto {
  sendMessageInput: SendMessageInChannelByAppIdInputDto;
  path: string;
}

export class SendBigPhotoDto {
  sendMessageInput: SendMessageInChannelByAppIdInputDto;
  path: string;
  pathPreview?: string;
}

export interface SendPhotoRequestDto {
  appId: string;
  channelId: string;
  text: string;
  photo: string;
}

type SendPhotoErrorsMap = {
  [key: string]: SendPhotoErrorResponse_ErrorCode;
};

export class SendPhotoErrors
  implements ChannelErrors<SendPhotoErrorResponse_ErrorCode>
{
  getChannelInfoErrors: SendPhotoErrorsMap = {
    UNRECOGNIZED: SendPhotoErrorResponse_ErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      SendPhotoErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      SendPhotoErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
  };

  getErrorValue(key: string): SendPhotoErrorResponse_ErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
