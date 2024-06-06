import { Api } from 'telegram/tl/api';
import { SendFileDto } from '../../dto/sendMedia.dto';
import { TelegramClientProvider } from '../../provider';
import FileSender from './fileSender';

class PhotoSender implements FileSender {
  async sendFile(
    sendFileDto: SendFileDto,
    provider: TelegramClientProvider,
  ): Promise<void> {
    let inputMedia: Api.TypeInputMedia;
    if (sendFileDto.fileMetadata.GetFileExt() == 'gif')
      inputMedia = await provider.getGifInputMedia({
        client: sendFileDto.sendMessageInput.client,
        fileMetadata: sendFileDto.fileMetadata,
      });
    if (sendFileDto.fileMetadata.GetFileBuffer().length >= 500000)
      inputMedia = await provider.getBigImageInputMedia({
        client: sendFileDto.sendMessageInput.client,
        fileMetadata: sendFileDto.fileMetadata,
      });
    else
      inputMedia = await provider.getPhotoInputMedia({
        client: sendFileDto.sendMessageInput.client,
        fileMetadata: sendFileDto.fileMetadata,
      });

    await provider.sendMediaToChannel({
      sendMessageInput: sendFileDto.sendMessageInput,
      inputMedia,
    });
  }
}

export default PhotoSender;
