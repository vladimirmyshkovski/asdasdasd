import { ConsoleLogger } from "@nestjs/common";
export {
  MethodLoggerDecorator,
  ClassLoggerDecorator,
} from "./logger.decorator";

export const LOGGER_NAME = "Logger";

export const getLogger = (name: string = LOGGER_NAME) =>
  process.env.NODE_ENV?.startsWith("dev")
    ? new ConsoleLogger(name)
    : new ConsoleLogger(name);

export const logger = getLogger(LOGGER_NAME);
