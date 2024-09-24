import { TelegramClient } from 'telegram';

export class ForwardMessagesInputDto {
  usernameFrom: string;
  usernameTo: string;
  client: TelegramClient;
  ids: number[];
}
