import { Api } from 'telegram/tl/api';
import { SendFileDto } from '../../dto/sendMedia.dto';
import { TelegramClientProvider } from '../../provider';
import { DocumentAttributes } from './fileAttributes/documentAttributes';
import FileSender from './fileSender';

class AudioSender implements FileSender {
  async sendFile(
    sendFileDto: SendFileDto,
    provider: TelegramClientProvider,
    documentAttributes: DocumentAttributes,
  ): Promise<number> {
    const inputMedia = await provider.getAudioInputMedia({
      client: sendFileDto.sendMessageInput.client,
      fileMetadata: sendFileDto.fileMetadata,
      documentAttributes,
    });

    const response = await provider.sendMediaToChannel({
      sendMessageInput: sendFileDto.sendMessageInput,
      inputMedia,
    });

    return ((response as Api.Updates).updates[0] as Api.UpdateMessageID).id;
  }
}

export default AudioSender;
