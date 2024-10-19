import { ConsoleLogger } from '@nestjs/common';
export const LOGGER_NAME = 'CmsPlanService';

export const getLogger = (name: string = LOGGER_NAME) =>
  process.env.NODE_ENV?.startsWith('dev')
    ? new ConsoleLogger(name)
    : new ConsoleLogger(name);
