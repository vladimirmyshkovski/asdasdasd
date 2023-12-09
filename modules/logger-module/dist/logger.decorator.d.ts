import { logger as defaultLogger } from './options';
import { LoggerService as AppLogger } from './logger.service';
export declare const prefixesForLoggers: string[];
export declare function Logger(prefix?: string): (target: object, key: string | symbol, index?: number) => void;
export declare function ClassLogger(opts?: {
    debug?: boolean;
}): (constructor: new (...args: any) => any) => new (...args: any) => any;
export declare const SERVICE_LOGGER_KEY = "logger";
export declare function MethodLogger<L extends new (...args: any) => AppLogger>(opts?: {
    debug?: boolean;
    logger?: L;
}): MethodDecorator;
export declare function LogDecorator(params?: {
    bubble?: boolean;
    logger?: typeof defaultLogger;
}): (target: any, propertyKey: string, propertyDescriptor: PropertyDescriptor) => void;
