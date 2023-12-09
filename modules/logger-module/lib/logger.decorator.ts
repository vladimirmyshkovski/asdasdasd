import { logger as defaultLogger } from './options';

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
