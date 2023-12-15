import { LoggerService as CommonLogger, ConsoleLogger } from '@nestjs/common';
import { Levels } from './levels';
import { Transport } from './transports';
import { Logger as WinstonLogger } from 'winston';
import { ILoggerConfig } from './logger.types';
export declare class LoggerService implements CommonLogger {
    logger: WinstonLogger;
    constructor(service: string, levels: Levels, transports: Transport[], exceptionHandlers: Transport[], rejectionHandlers: Transport[]);
    log(message: any, ...optionalparams: any[]): void;
    error(message: any, stack?: string, context?: string, ...optionalParams: any[]): void;
    warn(message: any, ...optionalParams: any[]): void;
    debug(message: any, ...optionalParams: any[]): void;
    verbose(message: any, ...optionalParams: any[]): void;
}
export declare class AppLogger extends ConsoleLogger {
    private readonly loggerOptions;
    private readonly winstonLogger;
    private prefix?;
    constructor(loggerOptions: ILoggerConfig);
    toString(data: any): string;
    debug(message: any, prefix?: string, ctx?: object): void;
    debugMethod(ctx: {
        target: string;
        method: string;
        args: any;
        res: any;
    }): void;
    error(message: string, stack?: string, prefix?: string, opts?: {
        sentry?: boolean;
    }): void;
    errorMethod(ctx: {
        target: string;
        method: string;
        args: any;
        err: Error;
    }): void;
    warn(message: string, prefix?: string, ctx?: object): void;
    log(message: string, prefix?: string, ctx?: object): void;
    setupFrom(instanceName: string): void;
    setPrefix(prefix: string): void;
}
