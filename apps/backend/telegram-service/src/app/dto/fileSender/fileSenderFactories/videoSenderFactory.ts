import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { VideoDocumentAttributes } from '../fileAttributes/videoAttributes';
import FileSender from '../fileSender';
import VideoSender from '../videoSender';
import FileSenderFactory from './fileSenderFactory';

class VideoSenderFactory implements FileSenderFactory {
  createFileSender(): FileSender {
    return new VideoSender();
  }

  createPhotoDocumentAttributes(): DocumentAttributes {
    return new VideoDocumentAttributes();
  }
}

export default VideoSenderFactory;
