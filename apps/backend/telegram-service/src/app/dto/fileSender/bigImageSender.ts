import { Api } from 'telegram/tl/api';
import { TelegramClientProvider } from '../../provider/client.provider';
import { SendFileDto, SendFilesDto } from '../sendMedia.dto';
import FileSender from './fileSender';
import { SendMessageInChannelByAppIdSuccessResponseDto } from '../sendMessageToChannelsByAppId.dto';

class BigImageSender implements FileSender {
  async sendFiles(
    { client, channelId, accessHash, files }: SendFilesDto,
    provider: TelegramClientProvider,
    inputSingleMedias: Api.InputSingleMedia[],
  ): Promise<SendMessageInChannelByAppIdSuccessResponseDto> {
    const response = await provider.sendMultiMediaToChannel({
      channelId: channelId,
      accessHash: accessHash,
      client: client,
      inputSingleMedias,
    });

    return provider.constructSendFilesResponse(response, files);
  }
  async sendFile(
    sendFileDto: SendFileDto,
    provider: TelegramClientProvider,
    inputMedia: Api.TypeInputMedia,
  ): Promise<number> {
    const response = await provider.sendMediaToChannel({
      sendMessageInput: sendFileDto.sendMessageInput,
      inputMedia,
    });

    return provider.constructSendFileResponse(response);
  }
}

export default BigImageSender;
