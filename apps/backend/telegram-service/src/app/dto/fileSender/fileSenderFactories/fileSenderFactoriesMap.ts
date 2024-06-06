/* eslint-disable @typescript-eslint/no-empty-function */
import FileSenderFactory from './fileSenderFactory';
import PhotoSenderFactory from './photoSenderFactory';
import VideoSenderFactory from './videoSenderFactory';

type FileSenderFactoriesMap = {
  [type: string]: FileSenderFactory;
};

class FileSenderFactories {
  private constructor() {}
  static readonly fileSenderFactoriesMap: FileSenderFactoriesMap = {
    image: new PhotoSenderFactory(),
    video: new VideoSenderFactory(),
  };
  static getFactory(fileType: string): FileSenderFactory {
    return FileSenderFactories.fileSenderFactoriesMap[fileType];
  }
}

export default FileSenderFactories;
