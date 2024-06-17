import { TelegramClient } from 'telegram/client/TelegramClient';

export class GetMessageByIdInput {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  id: number;
}
