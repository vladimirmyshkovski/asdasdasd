/* eslint-disable @typescript-eslint/no-empty-function */
import { FileMetadata } from '../../filesDto/sendMedia.dto';
import AudioSenderFactory from './audioSenderFactory';
import BigImageSenderFactory from './bigImageSenderFactory';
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
  BigImageSenderFactory = 'BigImageSenderFactory',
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
    BigImageSenderFactory: new BigImageSenderFactory(),
    OtherSenderFactory: new OtherSenderFactory(),
  };
  static getFactory(fileMetadata: FileMetadata): FileSenderFactory {
    return FileSenderFactories.fileSenderFactoriesMap[
      FileSenderFactories.getFactoryType(fileMetadata)
    ];
  }

  private static getFactoryType(fileMetadata: FileMetadata): SenderFactoryType {
    const type = fileMetadata.GetFileType();
    switch (type) {
      case 'image': {
        if (FileMetadata.GetFileExt(fileMetadata.GetMimeType()) == 'gif')
          return SenderFactoryType.GifSenderFactory;
        else if (fileMetadata.MoreOneMB())
          return SenderFactoryType.BigImageSenderFactory;
        else return SenderFactoryType.PhotoSenderFactory;
      }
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
