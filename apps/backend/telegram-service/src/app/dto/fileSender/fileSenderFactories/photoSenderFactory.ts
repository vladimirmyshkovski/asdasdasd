import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { PhotoDocumentAttributes } from '../fileAttributes/photoAttributes';
import FileSender from '../fileSender';
import PhotoSender from '../photoSender';
import FileSenderFactory from './fileSenderFactory';

class PhotoSenderFactory implements FileSenderFactory {
  createFileSender(): FileSender {
    return new PhotoSender();
  }

  createPhotoDocumentAttributes(): DocumentAttributes {
    return new PhotoDocumentAttributes();
  }
}

export default PhotoSenderFactory;
