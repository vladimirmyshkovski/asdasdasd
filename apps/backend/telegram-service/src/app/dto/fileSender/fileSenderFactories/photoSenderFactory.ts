import FileSender from '../fileSender';
import PhotoSender from '../photoSender';
import FileSenderFactory from './fileSenderFactory';

class PhotoSenderFactory implements FileSenderFactory {
  createFileSender(): FileSender {
    return new PhotoSender();
  }
}

export default PhotoSenderFactory;
