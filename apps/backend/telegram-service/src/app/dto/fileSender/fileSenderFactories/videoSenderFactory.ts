import FileSender from '../fileSender';
import VideoSender from '../videoSender';
import FileSenderFactory from './fileSenderFactory';

class VideoSenderFactory implements FileSenderFactory {
  createFileSender(): FileSender {
    return new VideoSender();
  }
}

export default VideoSenderFactory;
