import { Inject } from '@nestjs/common';
import { ConsoleLogger, LoggerService } from '@nestjs/common';

export const SERVICE_LOGGER_KEY = 'logger';

// eslint-disable-next-line
export function MethodLogger<L extends new (...args: any) => LoggerService>(
  opts: { debug?: boolean; logger?: L } = {},
): MethodDecorator {
  const injectLogger = Inject(opts.logger || ConsoleLogger);

  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    // get original method
    const originalMethod = descriptor.value;
    const instanceName = target.constructor.name;

    let logger: LoggerService = target[SERVICE_LOGGER_KEY];

    if (!logger) {
      injectLogger(target, SERVICE_LOGGER_KEY);
    }

    descriptor.value = async function (this: any, ...args: any[]) {
      logger = this[SERVICE_LOGGER_KEY];

      try {
        const result = await originalMethod.apply(this, args);

        if (opts.debug) {
          logger.debug({
            target: instanceName,
            method: propertyKey,
            args,
            res: result,
          });
        }

        return result;
      } catch (e) {
        if (opts.debug) {
          logger.debug({
            target: instanceName,
            method: propertyKey,
            args,
            err: e,
          });
        }

        throw e;
      }
    };
  };
}
