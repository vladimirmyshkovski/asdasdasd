import { SendFileDto } from '../../dto/sendMedia.dto';
import { TelegramClientProvider } from '../../provider';
import FileSender from './fileSender';

class VideoSender implements FileSender {
  async sendFile(
    sendFileDto: SendFileDto,
    provider: TelegramClientProvider,
  ): Promise<void> {
    const inputMedia = await provider.getVideoInputMedia({
      client: sendFileDto.sendMessageInput.client,
      fileMetadata: sendFileDto.fileMetadata,
    });

    await provider.sendMediaToChannel({
      sendMessageInput: sendFileDto.sendMessageInput,
      inputMedia,
    });
  }
}

export default VideoSender;
