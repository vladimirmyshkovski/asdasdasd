import { TelegramClient } from 'telegram/client/TelegramClient';
import { Api } from 'telegram/tl/api';
import { getFullNameFromPath, getAllFileData } from '../../../common/utils';
import {
  FileResponseDto,
  SendMessageInChannelByChannelIdInputDto,
} from '../messageDto/sendMessageToChannelsByChannelId.dto';
import { DocumentAttributes } from '../fileSender/fileAttributes/documentAttributes';
import { TelegramChannelClientProvider } from '../../provider';
import FileSenderFactory from '../fileSender/fileSenderFactories/fileSenderFactory';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const mime = require('mime-types');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const getMediaDimensions = require('get-media-dimensions');

export class FileMetadata {
  private constructor(
    buffer: Buffer,
    url: string,
    name: string,
    mimeType: string,
    dementions?: MediaDementions,
  ) {
    this.url = url;
    this.buffer = buffer;
    this.setMimeType(mimeType);
    this.setFileName(name);
    this.setDementions(dementions);
  }

  public static fromUrl = async (url: string): Promise<FileMetadata> => {
    const name = getFullNameFromPath(url);
    const mimeType = mime.contentType(name);
    const buffer = await getAllFileData(url);
    if (buffer.length == 0) throw new Error('Empty File');
    const type = FileMetadata.GetFileType(mimeType);
    let dementions: MediaDementions | undefined = undefined;
    if (type == 'image' || type == 'video' || type == 'audio')
      dementions = await getMediaDimensions(url, type);
    return new FileMetadata(buffer, url, name, mimeType, dementions);
  };

  public static fromBuffer = (
    buffer: Buffer,
    url: string,
    width?: number,
    height?: number,
    duration?: number,
  ): FileMetadata => {
    if (buffer.length == 0) throw new Error('Empty File');
    const name = getFullNameFromPath(url);
    const mimeType = mime.contentType(name);
    const type = FileMetadata.GetFileType(mimeType);
    let dementions: MediaDementions | undefined = undefined;
    if (type == 'image' || type == 'video' || type == 'audio')
      dementions = this.getDementionsFrom(type, width, height, duration);
    return new FileMetadata(buffer, url, name, mimeType, dementions);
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

  private static getDementionsFrom(
    type: string,
    width?: number,
    height?: number,
    duration?: number,
  ): MediaDementions {
    if (type == 'image' && width !== undefined && height !== undefined) {
      return { width, height };
    } else if (
      type == 'video' &&
      width !== undefined &&
      height !== undefined &&
      duration !== undefined
    ) {
      return { width, height, duration };
    } else if (type == 'audio' && duration !== undefined) {
      return { duration };
    } else
      throw new Error('FileMetadata.getDementionsFrom::unknown media size');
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

  GetUrl(): string {
    return this.url;
  }

  MoreOneMB(): boolean {
    return this.buffer.length >= Math.pow(2, 20);
  }

  public static GetFileType(mime: string): string {
    const indexOfSlach = mime.indexOf('/');
    if (indexOfSlach == -1)
      throw new Error('FileMetadata.GetFileType::wrong fromat of mime type');
    const type = mime.substring(0, indexOfSlach);
    return type;
  }

  public static GetFileExt(mime: string): string {
    if (mime == 'audio/mpeg') return 'mp3';
    if (mime == 'image/jpeg') return 'jpg';
    const indexOfSlach = mime.indexOf('/');
    if (indexOfSlach == -1 || indexOfSlach + 1 >= mime.length)
      throw new Error('FileMetadata.GetFileExt::wrong fromat of mime type');
    const type = mime.substring(indexOfSlach + 1);
    return type;
  }

  private mimeType: string;
  private fileName: string;
  private buffer: Buffer;
  private url: string;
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

export class GetInputMediaUploadedDocumentDto {
  file: Api.TypeInputFile;
  fileThumb?: Api.InputFile;
  attributes: Api.TypeDocumentAttribute[];
  mimeType: string;
}

export class SendMediaDto {
  sendMessageInput: SendMessageInChannelByChannelIdInputDto;
  inputMedia: Api.TypeInputMedia;
}

export class SendMultiMediaDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  inputSingleMedias: Api.InputSingleMedia[];
}

export class GetInputPhotoDto {
  client: TelegramClient;
  fileMetadata: FileMetadata;
}

export class GetInputGifDto {
  client: TelegramClient;
  fileMetadata: FileMetadata;
  documentAttributes: DocumentAttributes;
}

export class GetInputBigPhotoDto {
  client: TelegramClient;
  fileMetadata: FileMetadata;
  compressionCoefficient: number;
  documentAttributes: DocumentAttributes;
}

export class GetInputVideoDto {
  client: TelegramClient;
  fileMetadata: FileMetadata;
  documentAttributes: DocumentAttributes;
}

export class GetInputAudioDto {
  client: TelegramClient;
  fileMetadata: FileMetadata;
  documentAttributes: DocumentAttributes;
}

export class GetInputOtherDto {
  client: TelegramClient;
  fileMetadata: FileMetadata;
  documentAttributes: DocumentAttributes;
}

export class GetInputMediaDto {
  client: TelegramClient;
  provider: TelegramChannelClientProvider;
  fileMetadata: FileMetadata;
  compressionCoefficient: number;
}

export class GetInputMultiMediaDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  files: FileDto[];
  compressionCoefficient: number;
}

export class GetInputPreviewDto {
  client: TelegramClient;
  fileMetadata: FileMetadata;
  compressionCoefficient: number;
  prefixName: string;
}

export class SendFileDto {
  sendMessageInput: SendMessageInChannelByChannelIdInputDto;
  fileMetadata: FileMetadata;
}

export class SendFilesInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  files: FileDto[];
}

export class SendFilesOutputDto {
  groupedId?: string | undefined;
  singleMessageId?: number | undefined;
  fileIds: FileResponseDto[];
}

export class FileDto {
  id: string;
  fileMetadata: FileMetadata;
  text: string;
}

export class MessageDto {
  id: string;
  fileMetadata?: FileMetadata;
  text?: string;
}

export class SendBigFileDto {
  sendMessageInput: SendMessageInChannelByChannelIdInputDto;
  fileMetadata: FileMetadata;
  fileMetadataPreview?: FileMetadata;
}

export class SendMultiMediaToChannelDto {
  sendMessageInput: SendMessageInChannelByChannelIdInputDto;
  fileMetadata: FileMetadata;
  fileMetadataPreview?: FileMetadata;
}

export class GetMessageMediaDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  fileMetadata: FileMetadata;
  factory: FileSenderFactory;
}
