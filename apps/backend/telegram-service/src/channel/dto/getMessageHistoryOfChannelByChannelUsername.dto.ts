import { GetMessageHistoryOfChannelByChannelUsernameRequest } from '@kvads/proto/dist/target/telegram/channel.pb';

export class GetMessageHistoryOfChannelByChannelUsernameRequestDto
  implements GetMessageHistoryOfChannelByChannelUsernameRequest
{
  limit: number;
  offset: number;
  appId: string;
  channelUsername: string;
}
