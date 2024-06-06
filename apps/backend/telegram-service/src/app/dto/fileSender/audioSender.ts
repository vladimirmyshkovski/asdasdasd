import { SendFileDto } from '../../dto/sendMedia.dto';
import { TelegramClientProvider } from '../../provider';
import FileSender from './fileSender';

class AudioSender implements FileSender {
  async sendFile(
    sendFileDto: SendFileDto,
    provider: TelegramClientProvider,
  ): Promise<void> {
    const inputMedia = await provider.getAudioInputMedia({
      client: sendFileDto.sendMessageInput.client,
      fileMetadata: sendFileDto.fileMetadata,
    });

    await provider.sendMediaToChannel({
      sendMessageInput: sendFileDto.sendMessageInput,
      inputMedia,
    });
  }
}

export default AudioSender;
