import { SendMessageRequest } from '../app.pb';

export class SendMessageToChannelsByAppIdDto implements SendMessageRequest {
  appId: string;
  channelId: string;
  message: string;
}
