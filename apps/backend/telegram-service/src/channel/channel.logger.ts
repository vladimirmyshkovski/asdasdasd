import { ConsoleLogger } from '@nestjs/common';

const LOGGER_NAME = 'TelegramChannelModule';

export const getLogger = (name = LOGGER_NAME) =>
  process.env.NODE_ENV?.startsWith('dev')
    ? new ConsoleLogger(name)
    : new ConsoleLogger(name);

export const logger = getLogger();
