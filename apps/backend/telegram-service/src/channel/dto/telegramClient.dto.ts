import { TelegramClient } from 'telegram';
import { ChannelError } from './errorTypes';

export class TelegramClientResponseDto {
  client?: TelegramClient;
  error?: ChannelError;
}
