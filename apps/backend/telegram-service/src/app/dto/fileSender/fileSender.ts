import { SendFileDto } from '../../dto/sendMedia.dto';
import { TelegramClientProvider } from '../../provider/client.provider';
import { DocumentAttributes } from './fileAttributes/documentAttributes';

interface FileSender {
  sendFile(
    sendFileDto: SendFileDto,
    provider: TelegramClientProvider,
    attributes: DocumentAttributes,
  ): Promise<number>;
}

export default FileSender;
