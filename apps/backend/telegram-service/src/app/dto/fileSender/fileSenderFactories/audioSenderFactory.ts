import FileSender from '../fileSender';
import AudioSender from '../audioSender';
import FileSenderFactory from './fileSenderFactory';

class AudioSenderFactory implements FileSenderFactory {
  createFileSender(): FileSender {
    return new AudioSender();
  }
}

export default AudioSenderFactory;
