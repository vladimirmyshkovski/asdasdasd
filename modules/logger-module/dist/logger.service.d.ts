import { ConsoleLogger as CommonLogger } from '@nestjs/common';
import { Logger as WinstonLogger } from 'winston';
import { Levels } from './levels';
import { Transport } from './transports';
export declare class LoggerService extends CommonLogger {
    logger: WinstonLogger;
    constructor(service: string, levels: Levels, transports: Transport[], exceptionHandlers: Transport[], rejectionHandlers: Transport[]);
}
