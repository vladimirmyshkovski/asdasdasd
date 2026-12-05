import { SendMessageInChannelByChannelIdRequest } from '@kvads/proto/target/telegram/channel.pb';
import { SendMessageInChannelByChannelIdRequestDto } from '../dto';
import { FileRequestAdapter } from './fileRequestAdapter';

export class MessageAdapter {
  public static toSendMessageRequestDto(
    request: SendMessageInChannelByChannelIdRequest,
  ): SendMessageInChannelByChannelIdRequestDto {
    return {
      channelId: request.channelId,
      organizationId: request.organizationId,
      files:
        request.files == undefined
          ? []
          : request.files.map((file) =>
              FileRequestAdapter.toFileRequestDto(file),
            ),
    };
  }
}
