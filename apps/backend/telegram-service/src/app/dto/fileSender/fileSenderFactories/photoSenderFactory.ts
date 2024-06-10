import { Api } from 'telegram';
import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { PhotoDocumentAttributes } from '../fileAttributes/photoAttributes';
import FileSender from '../fileSender';
import PhotoSender from '../photoSender';
import FileSenderFactory from './fileSenderFactory';
import { GetInputMediaDto } from '../../sendMedia.dto';

class PhotoSenderFactory implements FileSenderFactory {
  createFileSender(): FileSender {
    return new PhotoSender();
  }

  createDocumentAttributes(): DocumentAttributes {
    return new PhotoDocumentAttributes();
  }

  async getInputMedia({
    client,
    provider,
    fileMetadata,
  }: GetInputMediaDto): Promise<Api.TypeInputMedia> {
    const inputFile = await provider.GetInputFile({
      client,
      buffer: fileMetadata.GetFileBuffer(),
      name: fileMetadata.GetFileName(),
    });

    const inputMedia = provider.GetInputMediaUploadedPhoto({
      file: inputFile,
    });
    return inputMedia;
  }

  getInputUploadedMedia(
    messageMedia: Api.TypeMessageMedia,
  ): Api.TypeInputMedia {
    const photo = (messageMedia as Api.MessageMediaPhoto).photo as Api.Photo;
    const inputPhoto = new Api.InputPhoto({
      id: photo.id,
      accessHash: photo.accessHash,
      fileReference: photo.fileReference,
    });
    return new Api.InputMediaPhoto({ id: inputPhoto });
  }
}

export default PhotoSenderFactory;
