import { Api, TelegramClient } from 'telegram';
import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { PhotoDocumentAttributes } from '../fileAttributes/photoAttributes';
import GifSender from '../photoSender';
import FileSenderFactory from './fileSenderFactory';
import { TelegramClientProvider } from '../../../provider/client.provider';
import { FileMetadata, GetInputMediaDto } from '../../sendMedia.dto';
import BigImageSender from '../bigImageSender';
import FileSender from '../fileSender';

class BigImageSenderFactory implements FileSenderFactory {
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
  createFileSender(): BigImageSender {
    return new GifSender();
  }

  createDocumentAttributes(): DocumentAttributes {
    return new PhotoDocumentAttributes();
  }

  async getInputMedia({
    client,
    provider,
    fileMetadata,
    compressionCoefficient,
  }: GetInputMediaDto): Promise<Api.TypeInputMedia> {
    const inputFile = await provider.GetInputFileBig({
      client,
      buffer: fileMetadata.GetFileBuffer(),
      name: fileMetadata.GetFileName(),
    });

    const inputFileThumb = await provider.getPreviewInputFile({
      client,
      fileMetadata: fileMetadata,
      compressionCoefficient: compressionCoefficient,
      prefixName: 'preview_',
    });

    const inputMedia = provider.GetInputMediaUploadedDocument({
      file: inputFile,
      fileThumb: inputFileThumb,
      mimeType: fileMetadata.GetMimeType(),
      attributes: await this.createDocumentAttributes().getFileAttributes(
        fileMetadata,
      ),
    });
    return inputMedia;
  }
}

export default BigImageSenderFactory;
