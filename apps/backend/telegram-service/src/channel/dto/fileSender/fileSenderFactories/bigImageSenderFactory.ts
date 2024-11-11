import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { PhotoDocumentAttributes } from '../fileAttributes/photoAttributes';
import FileSenderFactory from './fileSenderFactory';
import { GetInputMediaDto } from '../../filesDto/sendMedia.dto';
import { Api } from 'telegram/tl/api';

class DocumentImageSenderFactory implements FileSenderFactory {
  getInputFileLocation(
    messageMedia: Api.TypeMessageMedia,
  ): Api.InputFileLocation {
    throw new Error('Method not implemented.');
  }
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

export default DocumentImageSenderFactory;
