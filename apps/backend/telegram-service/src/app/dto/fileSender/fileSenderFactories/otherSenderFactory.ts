import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { OtherDocumentAttributes } from '../fileAttributes/otherAttributes';
import FileSender from '../fileSender';
import OtherSender from '../otherSender';
import FileSenderFactory from './fileSenderFactory';

class OtherSenderFactory implements FileSenderFactory {
  createFileSender(): FileSender {
    return new OtherSender();
  }

  createPhotoDocumentAttributes(): DocumentAttributes {
    return new OtherDocumentAttributes();
  }
}

export default OtherSenderFactory;
