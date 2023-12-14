import { ConsoleLogger } from '@nestjs/common';

export const logger = process.env.NODE_ENV?.startsWith('dev')
  ? new ConsoleLogger('TelegramBotService')
  : new ConsoleLogger('TelegramBotService'); // newLogger('TelegramService');
