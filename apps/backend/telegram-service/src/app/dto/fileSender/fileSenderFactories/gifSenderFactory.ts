import { Api, TelegramClient } from 'telegram';
import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { PhotoDocumentAttributes } from '../fileAttributes/photoAttributes';
import FileSender from '../fileSender';
import GifSender from '../photoSender';
import FileSenderFactory from './fileSenderFactory';
import { GetInputMediaDto } from '../../sendMedia.dto';

class GifSenderFactory implements FileSenderFactory {
  getInputUploadedMedia(
    messageMedia: Api.TypeMessageMedia,
  ): Api.TypeInputMedia {
    const document = (messageMedia as Api.MessageMediaDocument)
      .document as Api.Document;
    const inputDocument = new Api.InputDocument({
      id: document.id,
      accessHash: document.accessHash,
      fileReference: document.fileReference,
    });
    return new Api.InputMediaDocument({ id: inputDocument });
  }

  createFileSender(): FileSender {
    return new GifSender();
  }

  createDocumentAttributes(): DocumentAttributes {
    return new PhotoDocumentAttributes();
  }

  async getInputMedia({
    client,
    provider,
    fileMetadata,
  }: GetInputMediaDto): Promise<Api.TypeInputMedia> {
    const inputFile = await provider.GetInputFileBig({
      client,
      buffer: fileMetadata.GetFileBuffer(),
      name: fileMetadata.GetFileName(),
    });

    const inputMedia = provider.GetInputMediaUploadedDocument({
      file: inputFile,
      mimeType: fileMetadata.GetMimeType(),
      attributes: await this.createDocumentAttributes().getFileAttributes(
        fileMetadata,
      ),
    });
    return inputMedia;
  }
}

export default GifSenderFactory;
