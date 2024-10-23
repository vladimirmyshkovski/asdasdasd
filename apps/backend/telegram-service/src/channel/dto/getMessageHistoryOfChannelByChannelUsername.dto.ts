import { GetMessageHistoryOfChannelByChannelUsernameRequest } from '@kvads/proto/src/target/telegram/channel.pb';

export class GetMessageHistoryOfChannelByChannelUsernameRequestDto
  implements GetMessageHistoryOfChannelByChannelUsernameRequest
{
  limit: number;
  offset: number;
  channelUsername: string;
}
