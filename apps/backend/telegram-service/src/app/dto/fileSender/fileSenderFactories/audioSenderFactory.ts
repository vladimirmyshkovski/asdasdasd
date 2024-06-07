import FileSender from '../fileSender';
import AudioSender from '../audioSender';
import FileSenderFactory from './fileSenderFactory';
import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { AudioDocumentAttributes } from '../fileAttributes/audioAttributes';

class AudioSenderFactory implements FileSenderFactory {
  createFileSender(): FileSender {
    return new AudioSender();
  }

  createPhotoDocumentAttributes(): DocumentAttributes {
    return new AudioDocumentAttributes();
  }
}

export default AudioSenderFactory;
