import FileSenderFactory from './fileSenderFactory';
import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { AudioDocumentAttributes } from '../fileAttributes/audioAttributes';
import { GetInputMediaDto } from '../../filesDto/sendMedia.dto';
import { Api } from 'telegram/tl/api';
import { GetFileLocationOutputDto } from '../../filesDto/getFile.dto';

class AudioSenderFactory implements FileSenderFactory {
  getInputFileLocation(
    messageMedia: Api.TypeMessageMedia,
  ): GetFileLocationOutputDto {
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
    return new AudioDocumentAttributes();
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

export default AudioSenderFactory;
