import { ConsoleLogger, Logger } from '@nestjs/common';

export const logger = process.env.NODE_ENV?.startsWith('dev')
  ? new ConsoleLogger('TelegramAppMicroservice')
  : new ConsoleLogger('TelegramAppMicroservice');
