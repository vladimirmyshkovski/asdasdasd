import { GetMessageHistoryOfChannelByChannelIdRequest } from '@kvads/proto/dist/target/telegram/channel.pb';

export class GetMessageHistoryOfChannelByChannelIdRequestDto
  implements GetMessageHistoryOfChannelByChannelIdRequest
{
  limit: number;
  offset: number;
  channelId: string;
}
