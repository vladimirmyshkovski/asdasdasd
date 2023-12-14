import { format as wFormat } from 'winston';
import logform from 'logform';

import { LoggerService } from './logger.service';
import { getTransports } from './transports';
import { getExceptionHandlers, getRejectionHandlers } from './handlers';
import { levels } from './levels';
export const format: logform.Format = wFormat.combine(
  wFormat.timestamp(),
  wFormat.json(),
);
export const transports = getTransports();
export const exceptionHandlers = getExceptionHandlers();
export const rejectionHandlers = getRejectionHandlers();

export const Logger = LoggerService;

export const logger = new Logger(
  process.env.APP_NAME,
  levels,
  transports,
  exceptionHandlers,
  rejectionHandlers,
);

export const newLogger = (service: string) =>
  new Logger(service, levels, transports, exceptionHandlers, rejectionHandlers);
