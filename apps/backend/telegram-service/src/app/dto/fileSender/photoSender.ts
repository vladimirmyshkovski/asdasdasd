import { Api } from 'telegram/tl/api';
import { SendFileDto } from '../../dto/sendMedia.dto';
import { TelegramClientProvider } from '../../provider';
import FileSender from './fileSender';
import { DocumentAttributes } from './fileAttributes/documentAttributes';

class PhotoSender implements FileSender {
  async sendFile(
    sendFileDto: SendFileDto,
    provider: TelegramClientProvider,
    documentAttributes: DocumentAttributes,
  ): Promise<number> {
    let inputMedia: Api.TypeInputMedia;
    if (sendFileDto.fileMetadata.GetFileExt() == 'gif')
      inputMedia = await provider.getGifInputMedia({
        client: sendFileDto.sendMessageInput.client,
        fileMetadata: sendFileDto.fileMetadata,
        documentAttributes,
      });
    if (sendFileDto.fileMetadata.GetFileBuffer().length >= 500000)
      inputMedia = await provider.getBigImageInputMedia({
        client: sendFileDto.sendMessageInput.client,
        fileMetadata: sendFileDto.fileMetadata,
        compressionCoefficient: 2.5,
        documentAttributes,
      });
    else
      inputMedia = await provider.getPhotoInputMedia({
        client: sendFileDto.sendMessageInput.client,
        fileMetadata: sendFileDto.fileMetadata,
      });

    const response = await provider.sendMediaToChannel({
      sendMessageInput: sendFileDto.sendMessageInput,
      inputMedia,
    });

    return ((response as Api.Updates).updates[0] as Api.UpdateMessageID).id;
  }
}

export default PhotoSender;
