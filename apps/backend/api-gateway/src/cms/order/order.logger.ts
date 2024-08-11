import { ConsoleLogger, Logger } from '@nestjs/common';
export const LOGGER_NAME = 'CmsPublicationActionOrderService';
export const logger = process.env.NODE_ENV?.startsWith('dev')
  ? new ConsoleLogger(LOGGER_NAME)
  : new ConsoleLogger(LOGGER_NAME);

export const getLogger = (name: string = LOGGER_NAME) =>
  process.env.NODE_ENV?.startsWith('dev')
    ? new ConsoleLogger(name)
    : new ConsoleLogger(name);
