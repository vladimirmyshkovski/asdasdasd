import { Api } from 'telegram';
import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { VideoDocumentAttributes } from '../fileAttributes/videoAttributes';
import FileSenderFactory from './fileSenderFactory';
import { GetInputMediaDto } from '../../filesDto/sendMedia.dto';
import { getVideoPreview } from '@apps/backend/telegram-service/src/common/utils';
import { GetFileLocationOutputDto } from '../../filesDto/getFile.dto';

class VideoSenderFactory implements FileSenderFactory {
  getInputFileLocation(
    messageMedia: Api.MessageMediaDocument,
  ): GetFileLocationOutputDto {
    if (!messageMedia.document || messageMedia.document.className != 'Document')
      throw new Error('MESSAGE_DONT_HAS_FILE: ' + messageMedia.className);
    const { id, accessHash, fileReference } = messageMedia.document;
    return {
      location: new Api.InputDocumentFileLocation({
        id,
        accessHash,
        fileReference,
        thumbSize: '',
      }),
      size: messageMedia.document.size,
    };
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
    return new VideoDocumentAttributes();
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

    const preview = await getVideoPreview(fileMetadata.GetUrl());

    const inputFilePreview = await provider.GetInputFile({
      client,
      buffer: preview,
      name: 'preview_' + fileMetadata.GetFileName(),
    });

    const inputMedia = provider.GetInputMediaUploadedDocument({
      file: inputFile,
      mimeType: fileMetadata.GetMimeType(),
      fileThumb: inputFilePreview,
      attributes: await this.createDocumentAttributes().getFileAttributes(
        fileMetadata,
        {
          supportsStreaming: true,
          preloadPrefixSize: 65536,
        },
      ),
    });

    return inputMedia;
  }
}

export default VideoSenderFactory;
