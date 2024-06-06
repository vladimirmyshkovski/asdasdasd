import { imageSize } from 'image-size';
import { TelegramClient } from 'telegram/client/TelegramClient';
import { Api } from 'telegram/tl/api';
import { GetFullNameFromPath, getAllFileData } from '../../common/utils';
import { SendMessageInChannelByAppIdInputDto } from './sendMessageToChannelsByAppId.dto';
import { SendFileErrorResponse_ErrorCode } from '../app.pb';
import { ChannelErrors } from './errorTypes';
import { Result, parse } from 'file-type-mime';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const mime = require('mime-types');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const getMediaDimensions = require('get-media-dimensions');

export class FileMetadata {
  private constructor(
    buffer: Buffer,
    name: string,
    mimeType: string,
    dementions?: MediaDementions,
  ) {
    this.buffer = buffer;
    this.setMimeType(mimeType);
    this.setFileName(name);
    this.setDementions(dementions);
  }

  public static from = async (url: string): Promise<FileMetadata> => {
    const name = GetFullNameFromPath(url);
    const mimeType = mime.contentType(name);
    const buffer = await getAllFileData(url);
    //if (!typeRes) throw new Error('FileMetadata.from::unknown file extantion');
    return new FileMetadata(
      buffer,
      name,
      mimeType,
      await getMediaDimensions(url, FileMetadata.GetFileType(mimeType)),
    );
  };

  getDementions(): MediaDementions {
    if (!this.mediaDementions)
      new Error('FileMetadata.getDementions::is not media file');
    if (this.mimeType.startsWith('image')) {
      return this.mediaDementions as ImageDementions;
    } else if (this.mimeType.startsWith('video')) {
      return this.mediaDementions as VideoDementions;
    } else if (this.mimeType.startsWith('audio')) {
      return this.mediaDementions as AudioDementions;
    } else throw new Error('FileMetadata.getDementions::unknown media size');
  }

  private setMimeType(type?: string | undefined) {
    if (type === undefined)
      throw new Error('FileMetadata.setMimeType::type can not be undefined');
    this.mimeType = type;
  }

  setFileName(fileName: string) {
    if (fileName === undefined)
      throw new Error(
        'FileMetadata.setFileName::fileName can not be undefined',
      );
    this.fileName = fileName;
  }

  private setDementions(dementions?: MediaDementions) {
    if (dementions === undefined) return;
    if (this.mimeType.startsWith('image')) {
      this.mediaDementions = dementions as ImageDementions;
    } else if (this.mimeType.startsWith('video')) {
      this.mediaDementions = dementions as VideoDementions;
    } else if (this.mimeType.startsWith('audio')) {
      this.mediaDementions = dementions as AudioDementions;
    } else throw new Error('FileMetadata.getDementions::unknown media size');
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

  GetFileType(): string {
    return FileMetadata.GetFileType(this.mimeType);
  }

  public static GetFileType(mime: string): string {
    const indexOfSlach = mime.indexOf('/');
    if (indexOfSlach == -1)
      throw new Error('FileMetadata.GetFileType::wrong fromat of mime type');
    const type = mime.substring(0, indexOfSlach);
    return type;
  }

  GetFileExt(): string {
    const indexOfSlach = this.mimeType.indexOf('/');
    if (indexOfSlach == -1 || indexOfSlach + 1 >= this.mimeType.length)
      throw new Error('FileMetadata.GetFileExt::wrong fromat of mime type');
    const type = this.mimeType.substring(indexOfSlach + 1);
    return type;
  }

  private mimeType: string;
  private fileName: string;
  private buffer: Buffer;
  private mediaDementions?: MediaDementions;
}

type MediaDementions = ImageDementions | VideoDementions | AudioDementions;

export type ImageDementions = {
  width: number;
  height: number;
};

export type VideoDementions = {
  width: number;
  height: number;
  duration: number;
};

export type AudioDementions = {
  duration: number;
};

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
  getFileAttributes(
    fileMetadata: FileMetadata,
    params?: any,
  ): Promise<Api.TypeDocumentAttribute[]>;
}

export class PhotoDocumentAttributes implements DocumentAttributes {
  async getFileAttributes(
    fileMetadata: FileMetadata,
  ): Promise<Api.TypeDocumentAttribute[]> {
    const sizes = fileMetadata.getDementions() as ImageDementions;
    const attrs: Api.TypeDocumentAttribute[] = [
      new Api.DocumentAttributeFilename({
        fileName: fileMetadata.GetFileName(),
      }),
      new Api.DocumentAttributeImageSize({
        w: sizes.width,
        h: sizes.height,
      }),
    ];
    if (fileMetadata.GetFileExt() == 'gif')
      attrs.push(new Api.DocumentAttributeAnimated());
    return attrs;
  }
}

export class VideoDocumentAttributes implements DocumentAttributes {
  async getFileAttributes(
    fileMetadata: FileMetadata,
    params: { supportsStreaming?: boolean; preloadPrefixSize?: number } = {},
  ): Promise<Api.TypeDocumentAttribute[]> {
    const dementions = fileMetadata.getDementions() as VideoDementions;
    return [
      new Api.DocumentAttributeFilename({
        fileName: fileMetadata.GetFileName(),
      }),
      new Api.DocumentAttributeVideo({
        w: dementions.width,
        h: dementions.height,
        duration: dementions.duration,
        supportsStreaming: params.supportsStreaming,
        preloadPrefixSize: params.preloadPrefixSize,
      }),
    ];
  }
}

export class AudioDocumentAttributes implements DocumentAttributes {
  async getFileAttributes(
    fileMetadata: FileMetadata,
    params: { isVoice?: boolean } = {},
  ): Promise<Api.TypeDocumentAttribute[]> {
    const dementions = fileMetadata.getDementions() as AudioDementions;
    return [
      new Api.DocumentAttributeFilename({
        fileName: fileMetadata.GetFileName(),
      }),
      new Api.DocumentAttributeAudio({
        duration: dementions.duration,
        title: fileMetadata.GetFileName(),
        voice: params.isVoice,
      }),
    ];
  }
}

export class GetInputMediaUploadedDocumentDto {
  file: Api.TypeInputFile;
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
  fileMetadata: FileMetadata;
}

export class GetInputVideoDto {
  client: TelegramClient;
  fileMetadata: FileMetadata;
}

export class GetInputAudioDto {
  client: TelegramClient;
  fileMetadata: FileMetadata;
}

export class GetInputPreviewDto {
  client: TelegramClient;
  fileMetadata?: FileMetadata;
}

export class SendFileDto {
  sendMessageInput: SendMessageInChannelByAppIdInputDto;
  fileMetadata: FileMetadata;
}

export class SendBigFileDto {
  sendMessageInput: SendMessageInChannelByAppIdInputDto;
  fileMetadata: FileMetadata;
  fileMetadataPreview?: FileMetadata;
}

export interface SendFileRequestDto {
  appId: string;
  channelId: string;
  text: string;
  name: string;
  url: string;
}

type SendFileErrorsMap = {
  [key: string]: SendFileErrorResponse_ErrorCode;
};

export class SendFileErrors
  implements ChannelErrors<SendFileErrorResponse_ErrorCode>
{
  getChannelInfoErrors: SendFileErrorsMap = {
    UNRECOGNIZED: SendFileErrorResponse_ErrorCode.UNRECOGNIZED,
    TELEGRAM_APP_IS_NOT_EXISTS:
      SendFileErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
    TELEGRAM_CHANNEL_IS_NOT_EXISTS:
      SendFileErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
    FILE_IS_TOO_BIG: SendFileErrorResponse_ErrorCode.FILE_IS_TOO_BIG,
    FILE_PART_TOO_BIG: SendFileErrorResponse_ErrorCode.FILE_IS_TOO_BIG,
  };

  getErrorValue(key: string): SendFileErrorResponse_ErrorCode {
    return this.getChannelInfoErrors[key];
  }
}
