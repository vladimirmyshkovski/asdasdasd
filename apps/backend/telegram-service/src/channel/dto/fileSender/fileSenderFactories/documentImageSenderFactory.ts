import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { PhotoDocumentAttributes } from '../fileAttributes/photoAttributes';
import FileSenderFactory from './fileSenderFactory';
import { GetInputMediaDto } from '../../filesDto/sendMedia.dto';
import { Api } from 'telegram/tl/api';
import { GetFileLocationOutputDto } from '../../filesDto/getFile.dto';

class DocumentImageSenderFactory implements FileSenderFactory {
  getInputFileLocation(
    messageMedia: Api.MessageMediaDocument,
  ): GetFileLocationOutputDto {
    if (!messageMedia.document || messageMedia.document.className != 'Document')
      throw new Error('MESSAGE_DONT_HAS_FILE: ' + messageMedia.className);
    const { id, accessHash, fileReference, mimeType } = messageMedia.document;
    if (!messageMedia.document.thumbs)
      throw new Error('DOCUMENT_DONT_HAS_THUMBS: ' + mimeType);
    return {
      location: new Api.InputDocumentFileLocation({
        id,
        accessHash,
        fileReference,
        thumbSize: '',
      }),
      size: messageMedia.document.size,
    };
    throw new Error('HAS_NOT_PHOTO_STRIPED_FORMAT');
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
