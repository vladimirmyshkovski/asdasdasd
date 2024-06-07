import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import FileSender from '../fileSender';

interface FileSenderFactory {
  createFileSender(): FileSender;
  createPhotoDocumentAttributes(): DocumentAttributes;
}

export default FileSenderFactory;
