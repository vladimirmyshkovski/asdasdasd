import { TelegramClient } from 'telegram';
import { TelegramClientResponseDto } from './dto';

export class TelegramChannelParser {
  parseClientResponse(
    clientResponse: TelegramClientResponseDto,
  ): TelegramClient {
    if (!clientResponse.client) {
      if (clientResponse.error) throw new Error(clientResponse.error.message);
      else throw new Error('UNRECOGNIZED');
    }
    return clientResponse.client;
  }
}
