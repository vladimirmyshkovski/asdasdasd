import logform from 'logform';
import { LoggerService } from './logger.service';
export declare const format: logform.Format;
export declare const transports: import("./transports").Transport[];
export declare const exceptionHandlers: import("winston/lib/winston/transports").FileTransportInstance[];
export declare const rejectionHandlers: import("winston/lib/winston/transports").FileTransportInstance[];
export declare const Logger: typeof LoggerService;
export declare const logger: LoggerService;
export declare const newLogger: (service: string) => LoggerService;
