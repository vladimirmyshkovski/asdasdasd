import { ConsoleLogger } from "@nestjs/common";
export { MethodLoggerDecorator, ClassLoggerDecorator, } from "./logger.decorator";
export declare const LOGGER_NAME = "Logger";
export declare const getLogger: (name?: string) => ConsoleLogger;
export declare const logger: ConsoleLogger;
