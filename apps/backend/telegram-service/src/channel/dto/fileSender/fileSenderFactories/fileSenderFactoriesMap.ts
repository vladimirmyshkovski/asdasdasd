/* eslint-disable @typescript-eslint/no-empty-function */
import { Api } from 'telegram';
import { FileMetadata } from '../../filesDto/sendMedia.dto';
import AudioSenderFactory from './audioSenderFactory';
import DocumentImageSenderFactory from './documentImageSenderFactory';
import FileSenderFactory from './fileSenderFactory';
import GifSenderFactory from './gifSenderFactory';
import OtherSenderFactory from './otherSenderFactory';
import PhotoSenderFactory from './photoSenderFactory';
import VideoSenderFactory from './videoSenderFactory';

enum SenderFactoryType {
  PhotoSenderFactory = 'PhotoSenderFactory',
  VideoSenderFactory = 'VideoSenderFactory',
  AudioSenderFactory = 'AudioSenderFactory',
  GifSenderFactory = 'GifSenderFactory',
  DocumentImageSenderFactory = 'DocumentImageSenderFactory',
  OtherSenderFactory = 'OtherSenderFactory',
}

type FileSenderFactoriesMap = {
  [type in SenderFactoryType]: FileSenderFactory;
};

class FileSenderFactories {
  private constructor() {}
  static readonly fileSenderFactoriesMap: FileSenderFactoriesMap = {
    PhotoSenderFactory: new PhotoSenderFactory(),
    VideoSenderFactory: new VideoSenderFactory(),
    AudioSenderFactory: new AudioSenderFactory(),
    GifSenderFactory: new GifSenderFactory(),
    DocumentImageSenderFactory: new DocumentImageSenderFactory(),
    OtherSenderFactory: new OtherSenderFactory(),
  };
  static getFactory(
    fileTypeContainer: FileMetadata | Api.TypeMessageMedia,
  ): FileSenderFactory {
    const type: string =
      FileSenderFactories.getTypeFromTypeContainer(fileTypeContainer);
    return FileSenderFactories.fileSenderFactoriesMap[
      FileSenderFactories.getFactoryType(type)
    ];
  }

  static getTypeFromTypeContainer(
    fileTypeContainer: FileMetadata | Api.TypeMessageMedia,
  ) {
    if (fileTypeContainer instanceof FileMetadata) {
      return FileSenderFactories.getTypeFromFileMetadata(fileTypeContainer);
    } else {
      return FileSenderFactories.getTypeFromTypeMessageMedia(fileTypeContainer);
    }
  }

  private static getTypeFromFileMetadata(fileMetadata: FileMetadata): string {
    const type = fileMetadata.GetFileType();
    if (type == 'image') {
      if (FileMetadata.GetFileExt(fileMetadata.GetMimeType()) == 'gif')
        return 'gif';
      else if (fileMetadata.MoreOneMB()) return 'bigImage';
      else return 'photo';
    } else return type;
  }

  private static getTypeFromTypeMessageMedia(
    typeMessageMedia: Api.TypeMessageMedia,
  ): string {
    switch (typeMessageMedia.className) {
      case 'MessageMediaPhoto':
        return 'photo';
      case 'MessageMediaDocument': {
        if (!typeMessageMedia.document)
          throw new Error('getTypeFromTypeMessageMedia::MEDIA_DOCUMENT_NULL');
        if (typeMessageMedia.document.className == 'DocumentEmpty')
          throw new Error(
            'WRONG_DOCUMENT_FORMAT: ' + typeMessageMedia.document.className,
          );
        else {
          const type = FileMetadata.GetFileType(
            typeMessageMedia.document.mimeType,
          );

          if (type == 'image') {
            if (
              FileMetadata.GetFileExt(typeMessageMedia.document.mimeType) ==
              'gif'
            )
              return 'gif';
            else return 'bigImage';
          } else return type;
        }
      }
      case 'MessageMediaEmpty':
        throw new Error('WRONG_MEDIA_FORMAT: ' + typeMessageMedia.className);
      case 'MessageMediaUnsupported':
        throw new Error('WRONG_MEDIA_FORMAT: ' + typeMessageMedia.className);
      default:
        throw new Error('WRONG_MEDIA_FORMAT: ' + typeMessageMedia.className);
    }
  }

  private static getFactoryType(fileType: string): SenderFactoryType {
    switch (fileType) {
      case 'gif':
        return SenderFactoryType.GifSenderFactory;
      case 'photo':
        return SenderFactoryType.PhotoSenderFactory;
      case 'bigImage':
        return SenderFactoryType.DocumentImageSenderFactory;
      case 'video':
        return SenderFactoryType.VideoSenderFactory;
      case 'audio':
        return SenderFactoryType.AudioSenderFactory;
      default:
        return SenderFactoryType.OtherSenderFactory;
    }
  }
}

export default FileSenderFactories;
