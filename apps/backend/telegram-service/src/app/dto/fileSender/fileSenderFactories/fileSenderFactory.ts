import { Api } from 'telegram/tl/api';
import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import FileSender from '../fileSender';
import { GetInputMediaDto } from '../../sendMedia.dto';

interface FileSenderFactory {
  createFileSender(): FileSender;
  createDocumentAttributes(): DocumentAttributes;
  getInputMedia({
    client,
    provider,
    fileMetadata,
    compressionCoefficient,
  }: GetInputMediaDto): Promise<Api.TypeInputMedia>;
  getInputUploadedMedia(messageMedia: Api.TypeMessageMedia): Api.TypeInputMedia;
}

export default FileSenderFactory;
