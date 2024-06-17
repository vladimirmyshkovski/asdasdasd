import { SendFileDto, SendFilesDto } from '../../dto/sendMedia.dto';
import { TelegramClientProvider } from '../../provider';
import FileSender from './fileSender';
import { Api } from 'telegram/tl/api';
import { SendMessageInChannelByAppIdSuccessResponseDto } from '../sendMessageToChannelsByAppId.dto';

class OtherSender implements FileSender {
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

export default OtherSender;
