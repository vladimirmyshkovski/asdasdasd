import { SendFileDto } from '../../dto/sendMedia.dto';
import { TelegramClientProvider } from '../../provider/client.provider';

interface FileSender {
  sendFile(
    sendFileDto: SendFileDto,
    provider: TelegramClientProvider,
  ): Promise<void>;
}

export default FileSender;
