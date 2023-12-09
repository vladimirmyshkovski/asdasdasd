import { createLogger } from 'winston';
import { Injectable, ConsoleLogger as CommonLogger } from '@nestjs/common';
import { Logger as WinstonLogger } from 'winston';
// import { format } from "./options";
import { Levels } from './levels';
import { Transport } from './transports';

@Injectable()
export class LoggerService extends CommonLogger {
  logger: WinstonLogger;

  constructor(
    service: string,
    levels: Levels,
    transports: Transport[],
    exceptionHandlers: Transport[],
    rejectionHandlers: Transport[],
  ) {
    super();
    this.logger = createLogger({
      levels,
      // format,
      defaultMeta: {
        service,
      },
      transports,
      exceptionHandlers,
      rejectionHandlers,
    });
  }

  // /**
  //  * Write a 'log' level log.
  //  */
  // log(message: any, ...optionalParams: any[]) {
  //   this.logger.log("info", message, (value) => {
  //     console.log("after log in LoggerService", value);
  //   });
  //   super.log(message, optionalParams);
  // }

  // /**
  //  * Write an 'error' level log.
  //  */
  // error(
  //   message: any,
  //   stack?: string,
  //   context?: string,
  //   ...optionalParams: any[]
  // ) {
  //   this.logger.log("error", message, (value) => {
  //     console.log("after error in LoggerService", value);
  //   });
  //   super.error(message, stack, context, optionalParams);
  // }

  // /**
  //  * Write a 'warn' level log.
  //  */
  // warn(message: any, ...optionalParams: any[]) {
  //   this.logger.log("warm", message, (value) => {
  //     console.log("after warm in LoggerService", value);
  //   });
  //   super.warn(message, optionalParams);
  // }

  // /**
  //  * Write a 'debug' level log.
  //  */
  // debug(message: any, ...optionalParams: any[]) {
  //   this.logger.log("debug", message, (value) => {
  //     console.log("after debug in LoggerService", value);
  //   });
  //   super.debug(message, optionalParams);
  // }

  // /**
  //  * Write a 'verbose' level log.
  //  */
  // verbose(message: any, ...optionalParams: any[]) {
  //   this.logger.log("verbose", message, (value) => {
  //     console.log("after verbose in LoggerService", value);
  //   });
  //   super.verbose(message, optionalParams);
  // }
}
