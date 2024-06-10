import { Api } from 'telegram';
import { SendFileDto, SendFilesDto } from '../../dto/sendMedia.dto';
import { TelegramClientProvider } from '../../provider/client.provider';
import { SendMessageInChannelByAppIdSuccessResponseDto } from '../sendMessageToChannelsByAppId.dto';

interface FileSender {
  sendFile(
    sendFileDto: SendFileDto,
    provider: TelegramClientProvider,
    inputMedia: Api.TypeInputMedia,
  ): Promise<number>;

  sendFiles(
    { client, channelId, accessHash, files }: SendFilesDto,
    provider: TelegramClientProvider,
    inputMedias: Api.TypeInputSingleMedia[],
  ): Promise<SendMessageInChannelByAppIdSuccessResponseDto>;
}

export default FileSender;
