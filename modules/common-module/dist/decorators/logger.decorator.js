"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClassLoggerDecorator = exports.MethodLoggerDecorator = void 0;
exports.copyMetadata = copyMetadata;
require("reflect-metadata");
const common_1 = require("@nestjs/common");
const DEFAULT_OPTIONS = {
    prefix: "Function",
    timestamp: true,
};
function copyMetadata(from, to) {
    const metadataKeys = Reflect.getMetadataKeys(from);
    metadataKeys.map((key) => {
        const value = Reflect.getMetadata(key, from);
        Reflect.defineMetadata(key, value, to);
    });
}
const MethodLoggerDecorator = (target, propertyKey, descriptor, options) => {
    const original = descriptor.value;
    let logger;
    const method = descriptor?.value;
    const transform = options?.transform;
    descriptor.value = async function (...args) {
        const currentTime = Date.now();
        let payload = [];
        if ("logger" in this) {
            logger = this.logger;
        }
        else {
            logger = options?.logger
                ? options.logger
                : new common_1.Logger(options?.prefix || target?.name);
        }
        if (transform !== undefined) {
            payload = transform(payload);
        }
        else {
            payload = args;
        }
        logger.log(`'${propertyKey}' invoke -> ${JSON.stringify(payload)}`);
        let executeTime = "";
        try {
            const data = await method.apply(this, args);
            executeTime = options?.timestamp ? `${Date.now() - currentTime}ms.` : "";
            logger.log(`'${propertyKey}' result -> ${JSON.stringify(data)} | ${executeTime}`);
            return data;
        }
        catch (e) {
            executeTime = options?.timestamp ? `${Date.now() - currentTime}ms.` : "";
            logger.error(`'${propertyKey}' error -> ${JSON.stringify(e)} | ${executeTime}`);
            throw e;
        }
    };
};
exports.MethodLoggerDecorator = MethodLoggerDecorator;
const ClassLoggerDecorator = (decorator, options = DEFAULT_OPTIONS) => {
    const dec = decorator || exports.MethodLoggerDecorator;
    return (target) => {
        let descriptors = Object.getOwnPropertyDescriptors(target.prototype);
        const prefix = target.name || options?.prefix || "";
        if (options.deep) {
            let base = Object.getPrototypeOf(target);
            while (base.prototype) {
                const baseDescriptors = Object.getOwnPropertyDescriptors(base.prototype);
                descriptors = { ...baseDescriptors, ...descriptors };
                base = Object.getPrototypeOf(base);
            }
        }
        for (const [propName, descriptor] of Object.entries(descriptors)) {
            const isMethod = typeof descriptor.value == "function" &&
                propName != "constructor" &&
                propName != "onModuleInit";
            if (options.exclude?.includes(propName))
                continue;
            if (options.excludePrefix && propName.startsWith(options.excludePrefix))
                continue;
            if (!isMethod)
                continue;
            const originalMethod = descriptor.value;
            dec(target, propName, descriptor, { ...options, prefix });
            if (originalMethod != descriptor.value) {
                copyMetadata(originalMethod, descriptor.value);
            }
            Object.defineProperty(target.prototype, propName, descriptor);
        }
    };
};
exports.ClassLoggerDecorator = ClassLoggerDecorator;
