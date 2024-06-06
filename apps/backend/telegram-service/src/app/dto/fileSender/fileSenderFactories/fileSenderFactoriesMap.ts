/* eslint-disable @typescript-eslint/no-empty-function */
import AudioSenderFactory from './audioSenderFactory';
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
    audio: new AudioSenderFactory(),
  };
  static getFactory(fileType: string): FileSenderFactory {
    return FileSenderFactories.fileSenderFactoriesMap[fileType];
  }
}

export default FileSenderFactories;
