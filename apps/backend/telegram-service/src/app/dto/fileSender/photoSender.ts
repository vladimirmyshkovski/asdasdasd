import { SendFileDto } from '../../dto/sendMedia.dto';
import { TelegramClientProvider } from '../../provider';
import FileSender from './fileSender';

class PhotoSender implements FileSender {
  async sendFile(
    sendFileDto: SendFileDto,
    provider: TelegramClientProvider,
  ): Promise<void> {
    const inputMedia = await provider.getPhotoInputMedia({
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
