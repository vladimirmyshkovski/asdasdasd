import { SendFileDto, SendFilesDto } from '../../dto/sendMedia.dto';
import { TelegramClientProvider } from '../../provider';
import FileSender from './fileSender';
import { Api } from 'telegram/tl/api';
import { SendMessageInChannelByAppIdSuccessResponseDto } from '../sendMessageToChannelsByAppId.dto';

class OtherSender implements FileSender {
  sendFiles(
    { client, channelId, accessHash, files }: SendFilesDto,
    provider: TelegramClientProvider,
    inputMedias: Api.InputSingleMedia[],
  ): Promise<SendMessageInChannelByAppIdSuccessResponseDto> {
    throw new Error('Method not implemented.');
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

    return ((response as Api.Updates).updates[0] as Api.UpdateMessageID).id;
  }
}

export default OtherSender;
