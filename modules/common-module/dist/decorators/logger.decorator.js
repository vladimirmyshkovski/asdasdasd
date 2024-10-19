"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClassLoggerDecorator = exports.MethodLoggerDecorator = void 0;
exports.copyMetadata = copyMetadata;
const tslib_1 = require("tslib");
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
    const method = descriptor === null || descriptor === void 0 ? void 0 : descriptor.value;
    const transform = options === null || options === void 0 ? void 0 : options.transform;
    descriptor.value = function (...args) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const currentTime = Date.now();
            let payload = [];
            if ("logger" in this) {
                logger = this.logger;
            }
            else {
                logger = (options === null || options === void 0 ? void 0 : options.logger)
                    ? options.logger
                    : new common_1.Logger((options === null || options === void 0 ? void 0 : options.prefix) || (target === null || target === void 0 ? void 0 : target.name));
            }
            if (transform !== undefined) {
                payload = transform(payload);
            }
            else {
                payload = args;
            }
            logger.log(`'${propertyKey}' invoke -> ${JSON.stringify(payload, null, 2)}`);
            let executeTime = "";
            try {
                const data = yield method.apply(this, args);
                executeTime = (options === null || options === void 0 ? void 0 : options.timestamp) ? `${Date.now() - currentTime}ms.` : "";
                logger.log(`'${propertyKey}' result -> ${JSON.stringify(data, null, 2)} | ${executeTime}`);
                return data;
            }
            catch (e) {
                executeTime = (options === null || options === void 0 ? void 0 : options.timestamp) ? `${Date.now() - currentTime}ms.` : "";
                logger.error(`'${propertyKey}' error -> ${JSON.stringify(e, null, 2)} | ${executeTime}`);
            }
        });
    };
};
exports.MethodLoggerDecorator = MethodLoggerDecorator;
const ClassLoggerDecorator = (decorator, options = DEFAULT_OPTIONS) => {
    const dec = decorator || exports.MethodLoggerDecorator;
    return (target) => {
        var _a;
        let descriptors = Object.getOwnPropertyDescriptors(target.prototype);
        const prefix = target.name || (options === null || options === void 0 ? void 0 : options.prefix) || "";
        if (options.deep) {
            let base = Object.getPrototypeOf(target);
            while (base.prototype) {
                const baseDescriptors = Object.getOwnPropertyDescriptors(base.prototype);
                descriptors = Object.assign(Object.assign({}, baseDescriptors), descriptors);
                base = Object.getPrototypeOf(base);
            }
        }
        for (const [propName, descriptor] of Object.entries(descriptors)) {
            const isMethod = typeof descriptor.value == "function" &&
                propName != "constructor" &&
                propName != "onModuleInit";
            if ((_a = options.exclude) === null || _a === void 0 ? void 0 : _a.includes(propName))
                continue;
            if (options.excludePrefix && propName.startsWith(options.excludePrefix))
                continue;
            if (!isMethod)
                continue;
            const originalMethod = descriptor.value;
            dec(target, propName, descriptor, Object.assign(Object.assign({}, options), { prefix }));
            if (originalMethod != descriptor.value) {
                copyMetadata(originalMethod, descriptor.value);
            }
            Object.defineProperty(target.prototype, propName, descriptor);
        }
    };
};
exports.ClassLoggerDecorator = ClassLoggerDecorator;
