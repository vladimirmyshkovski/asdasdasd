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
    throw new Error('Method not implemented.');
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
    documentAttributes,
  }: GetInputMediaDto): Promise<Api.TypeInputMedia> {
    const inputFile = await provider.GetInputFileBig({
      client,
      buffer: fileMetadata.GetFileBuffer(),
      name: fileMetadata.GetFileName(),
    });

    const inputMedia = provider.GetInputMediaUploadedDocument({
      file: inputFile,
      mimeType: fileMetadata.GetMimeType(),
      attributes: await documentAttributes.getFileAttributes(fileMetadata),
    });
    return inputMedia;
  }
}

export default OtherSenderFactory;
