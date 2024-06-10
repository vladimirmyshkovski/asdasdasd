import { Api, TelegramClient } from 'telegram';
import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { VideoDocumentAttributes } from '../fileAttributes/videoAttributes';
import FileSender from '../fileSender';
import VideoSender from '../videoSender';
import FileSenderFactory from './fileSenderFactory';
import { FileMetadata, GetInputMediaDto } from '../../sendMedia.dto';
import { TelegramClientProvider } from '../../../provider';

class VideoSenderFactory implements FileSenderFactory {
  getInputUploadedMedia(
    messageMedia: Api.TypeMessageMedia,
  ): Api.TypeInputMedia {
    throw new Error('Method not implemented.');
  }
  createFileSender(): FileSender {
    return new VideoSender();
  }

  createDocumentAttributes(): DocumentAttributes {
    return new VideoDocumentAttributes();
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
      attributes: await documentAttributes.getFileAttributes(fileMetadata, {
        supportsStreaming: true,
        preloadPrefixSize: 65536,
      }),
    });

    return inputMedia;
  }
}

export default VideoSenderFactory;
