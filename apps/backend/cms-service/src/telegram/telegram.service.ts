import { Injectable } from '@nestjs/common';
import { TelegramGrcpServiseProvider } from './providers/grcp.provider';

@Injectable()
export class TelegramService {
  constructor(
    private readonly telegramGrcpServiseProvider: TelegramGrcpServiseProvider,
  ) {}
}
