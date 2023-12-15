import { logger as defaultLogger } from './options';

import { Inject } from '@nestjs/common';
// import { LoggerService as AppLogger } from './logger.service';
import { LoggerService } from '@nestjs/common';

export const prefixesForLoggers: string[] = new Array<string>();

export function Logger(prefix = '') {
  if (!prefixesForLoggers.includes(prefix)) {
    prefixesForLoggers.push(prefix);
  }

  return Inject(`LoggerService:${prefix}`);
}
// eslint-disable-next-line
export function ClassLogger(opts: { debug?: boolean } = { debug: true }) {
  const ignoreKeys: string[] = ['constructor'];

  // eslint-disable-next-line
  return (
    constructor: new (...args: any) => any,
  ): new (...args: any) => any => {
    Logger(constructor.name)(constructor.prototype, SERVICE_LOGGER_KEY);

    const propertyKeys = Object.getOwnPropertyNames(constructor.prototype);

    return class extends constructor {
      constructor(...args: any) {
        super(...args);

        const proto = constructor.prototype;

        for (const propertyKey of propertyKeys) {
          const property = constructor.prototype[propertyKey];

          if (
            typeof property === 'function' &&
            !ignoreKeys.includes(propertyKey)
          ) {
            const descriptor: PropertyDescriptor =
              Object.getOwnPropertyDescriptor(
                proto,
                propertyKey,
              ) as PropertyDescriptor;

            // eslint-disable-next-line
            MethodLogger({ debug: opts.debug })(proto, propertyKey, descriptor);

            Object.defineProperty(this, propertyKey, descriptor);
          }
        }
      }
    };
  };
}
export const SERVICE_LOGGER_KEY = 'logger';

// eslint-disable-next-line
export function MethodLogger<L extends new (...args: any) => LoggerService>(
  opts: { debug?: boolean; logger?: L } = {},
): MethodDecorator {
  const injectLogger = Inject(opts.logger);

  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    // get original method
    const originalMethod = descriptor.value;
    // const instanceName = target.constructor.name;
    console.log('propertyKey', propertyKey);
    let logger: LoggerService = target[SERVICE_LOGGER_KEY];

    if (!logger) {
      injectLogger(target, SERVICE_LOGGER_KEY);
    }

    descriptor.value = async function (this: any, ...args: any[]) {
      logger = this[SERVICE_LOGGER_KEY];

      try {
        const result = await originalMethod.apply(this, args);

        if (opts.debug) {
          /*
          logger.debugMethod({
            target: instanceName,
            method: propertyKey,
            args,
            res: result,
          });
          */
        }

        return result;
      } catch (e) {
        if (opts.debug) {
          /*
          logger.errorMethod({
            target: instanceName,
            method: propertyKey,
            args,
            err: e,
          });
          */
        }

        throw e;
      }
    };
  };
}
export function LogDecorator(params?: {
  bubble?: boolean;
  logger?: typeof defaultLogger;
}) {
  if (params) {
    if (!('bubble' in params)) {
      params.bubble = true;
    }
    if (!('logger' in params)) {
      params.logger = defaultLogger;
    }
  } else {
    params = {
      bubble: true,
      logger: defaultLogger,
    };
  }
  const { bubble, logger } = params;
  return (
    target: any,
    propertyKey: string,
    propertyDescriptor: PropertyDescriptor,
  ) => {
    // get original method
    const originalMethod = propertyDescriptor.value;

    // redefine descriptor value within own function block
    propertyDescriptor.value = async function (...args: any[]) {
      try {
        logger.log(`${target.constructor.name}.${propertyKey}(${args})`);
        const result = await originalMethod.apply(this, args);
        let logResult = result;

        // stringify object result for pretty displaying
        if (typeof result === 'object') {
          logResult = JSON.stringify(result);
        }
        logger.log(
          `Result of calling ${target.constructor.name}.${propertyKey}(${args}): ${logResult}`,
        );
        return result;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'UNKNOWN ERROR MESSAGE';
        const stack = error instanceof Error ? error.stack : 'UNKNOWN STACK';
        logger.error(
          `${target.constructor.name}.${propertyKey}(${args}): [${message}]`,
          stack,
        );

        // rethrow error, so it can bubble up
        if (bubble) {
          throw error;
        }
      }
    };
  };
}
