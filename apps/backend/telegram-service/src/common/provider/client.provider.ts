import { TelegramClient } from 'telegram';
import { Injectable } from '@nestjs/common';
import { GetClientInputDto } from '../dto';
import { StringSession } from 'telegram/sessions/StringSession';

@Injectable()
export class TelegramClientProvider {
  async connect(client: TelegramClient) {
    if (!client.connected) await client.connect();
  }

  async disconnect(client: TelegramClient) {
    if (client.connected) await client.disconnect();
  }

  getClient({
    stringSession,
    apiId,
    apiHash,
    options,
  }: GetClientInputDto): TelegramClient {
    return new TelegramClient(
      new StringSession(stringSession),
      apiId,
      apiHash,
      options,
    );
  }
}
