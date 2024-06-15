import { TelegramClient } from 'telegram/client/TelegramClient';
import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { OtherDocumentAttributes } from '../fileAttributes/otherAttributes';
import FileSender from '../fileSender';
import OtherSender from '../otherSender';
import FileSenderFactory from './fileSenderFactory';
import { TelegramClientProvider } from '../../../provider/client.provider';
import { FileMetadata, GetInputMediaDto } from '../../sendMedia.dto';
import { Api } from 'telegram/tl/api';

class OtherSenderFactory implements FileSenderFactory {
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
    return new OtherSender();
  }

  createDocumentAttributes(): DocumentAttributes {
    return new OtherDocumentAttributes();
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

export default OtherSenderFactory;
