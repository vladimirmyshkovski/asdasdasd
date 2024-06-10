import { Api } from 'telegram/tl/api';
import { SendFileDto, SendFilesDto } from '../../dto/sendMedia.dto';
import { TelegramClientProvider } from '../../provider';
import FileSender from './fileSender';
import { SendMessageInChannelByAppIdSuccessResponseDto } from '../sendMessageToChannelsByAppId.dto';
import bigInt = require('big-integer');

class PhotoSender implements FileSender {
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

    //console.log((response as Api.Updates).updates);

    const result: SendMessageInChannelByAppIdSuccessResponseDto = {
      publicationId: bigInt(-1).toString(),
      messageIds: [],
    };

    const updates = (response as Api.Updates).updates.filter(
      (update) => update.className === 'UpdateNewChannelMessage',
    );
    for (let i = 0; i < updates.length; i++)
      if (updates[i].className === 'UpdateNewChannelMessage') {
        const msg = (updates[i] as Api.UpdateNewChannelMessage)
          .message as Api.Message;
        if (
          result.publicationId == bigInt(-1).toString() &&
          msg.groupedId !== undefined
        )
          result.publicationId = msg.groupedId.toString();
        result.messageIds.push({
          fileUrl: files[i].fileMetadata.GetUrl(),
          id: msg.id,
        });
      }

    return result;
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

export default PhotoSender;
