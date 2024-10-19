import "reflect-metadata";

import { Logger as CommonLogger, LoggerService } from "@nestjs/common";

export type Transform = (data: any) => any;

export interface MethodLoggerDecoratorOptions {
  logger?: LoggerService;
  prefix?: string;
  transform?: Transform;
  timestamp?: boolean;
}

export interface ClassLoggerDecoratorOptions {
  deep?: boolean;
  exclude?: string[];
  excludePrefix?: string;
  logger?: LoggerService;
  prefix?: string;
  transform?: Transform;
  timestamp?: boolean;
}

const DEFAULT_OPTIONS: MethodLoggerDecoratorOptions = {
  prefix: "Function",
  timestamp: true,
};

/**
 * Copies all metadata from one object to another.
 * Useful for overwriting function definition in
 * decorators while keeping all previously
 * attached metadata
 *
 * @param from object to copy metadata from
 * @param to object to copy metadata to
 */
export function copyMetadata(from: any, to: any) {
  const metadataKeys = Reflect.getMetadataKeys(from);
  metadataKeys.map((key) => {
    const value = Reflect.getMetadata(key, from);
    Reflect.defineMetadata(key, value, to);
  });
}

export const MethodLoggerDecorator = (
  target: any,
  propertyKey: string,
  descriptor: PropertyDescriptor,
  options?: MethodLoggerDecoratorOptions // = DEFAULT_OPTIONS,
) => {
  const original = descriptor.value;

  let logger: LoggerService;

  const method = descriptor?.value;
  const transform = options?.transform;

  descriptor.value = async function <T>(...args: unknown[]): Promise<T> {
    const currentTime = Date.now();
    let payload: unknown[] = [];

    if ("logger" in this) {
      logger = this.logger as LoggerService;
    } else {
      logger = options?.logger
        ? options.logger
        : new CommonLogger(options?.prefix || target?.name);
    }
    if (transform !== undefined) {
      payload = transform(payload);
    } else {
      payload = args;
    }

    logger.log(
      `'${propertyKey}' invoke -> ${JSON.stringify(payload, null, 2)}`
    );

    let executeTime = "";

    try {
      const data = await method.apply(this, args);
      executeTime = options?.timestamp ? `${Date.now() - currentTime}ms.` : "";
      logger.log(
        `'${propertyKey}' result -> ${JSON.stringify(
          data,
          null,
          2
        )} | ${executeTime}`
      );
      return data;
    } catch (e) {
      executeTime = options?.timestamp ? `${Date.now() - currentTime}ms.` : "";
      logger.error(
        `'${propertyKey}' error -> ${JSON.stringify(
          e,
          null,
          2
        )} | ${executeTime}`
      );
    }
  };
};

export const ClassLoggerDecorator = (
  decorator?: typeof MethodLoggerDecorator,
  options: ClassLoggerDecoratorOptions = DEFAULT_OPTIONS
) => {
  const dec = decorator || MethodLoggerDecorator;
  return (target: any) => {
    let descriptors = Object.getOwnPropertyDescriptors(target.prototype);
    const prefix = target.name || options?.prefix || "";
    if (options.deep) {
      let base = Object.getPrototypeOf(target);
      while (base.prototype) {
        const baseDescriptors = Object.getOwnPropertyDescriptors(
          base.prototype
        );
        descriptors = { ...baseDescriptors, ...descriptors };
        base = Object.getPrototypeOf(base);
      }
    }
    for (const [propName, descriptor] of Object.entries(descriptors)) {
      const isMethod =
        typeof descriptor.value == "function" &&
        propName != "constructor" &&
        propName != "onModuleInit";

      if (options.exclude?.includes(propName)) continue;
      if (options.excludePrefix && propName.startsWith(options.excludePrefix))
        continue;
      if (!isMethod) continue;

      const originalMethod = descriptor.value;
      dec(target, propName, descriptor, { ...options, prefix });
      if (originalMethod != descriptor.value) {
        copyMetadata(originalMethod, descriptor.value);
      }
      Object.defineProperty(target.prototype, propName, descriptor);
    }
  };
};
