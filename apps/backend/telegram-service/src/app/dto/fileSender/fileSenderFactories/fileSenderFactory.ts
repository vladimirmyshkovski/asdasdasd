import FileSender from '../fileSender';

interface FileSenderFactory {
  createFileSender(): FileSender;
}

export default FileSenderFactory;
