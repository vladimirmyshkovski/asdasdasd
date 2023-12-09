"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogDecorator = exports.MethodLogger = exports.SERVICE_LOGGER_KEY = exports.ClassLogger = exports.Logger = exports.prefixesForLoggers = void 0;
const tslib_1 = require("tslib");
const options_1 = require("./options");
const common_1 = require("@nestjs/common");
const logger_service_1 = require("./logger.service");
exports.prefixesForLoggers = new Array();
function Logger(prefix = '') {
    if (!exports.prefixesForLoggers.includes(prefix)) {
        exports.prefixesForLoggers.push(prefix);
    }
    return (0, common_1.Inject)(`LoggerService${prefix}`);
}
exports.Logger = Logger;
function ClassLogger(opts = { debug: true }) {
    const ignoreKeys = ['constructor'];
    return (constructor) => {
        Logger(constructor.name)(constructor.prototype, exports.SERVICE_LOGGER_KEY);
        const propertyKeys = Object.getOwnPropertyNames(constructor.prototype);
        return class extends constructor {
            constructor(...args) {
                super(...args);
                const proto = constructor.prototype;
                for (const propertyKey of propertyKeys) {
                    const property = constructor.prototype[propertyKey];
                    if (typeof property === 'function' &&
                        !ignoreKeys.includes(propertyKey)) {
                        const descriptor = Object.getOwnPropertyDescriptor(proto, propertyKey);
                        MethodLogger({ debug: opts.debug })(proto, propertyKey, descriptor);
                        Object.defineProperty(this, propertyKey, descriptor);
                    }
                }
            }
        };
    };
}
exports.ClassLogger = ClassLogger;
exports.SERVICE_LOGGER_KEY = 'logger';
function MethodLogger(opts = {}) {
    const injectLogger = (0, common_1.Inject)(opts.logger || logger_service_1.LoggerService);
    return function (target, propertyKey, descriptor) {
        const originalMethod = descriptor.value;
        const instanceName = target.constructor.name;
        let logger = target[exports.SERVICE_LOGGER_KEY];
        if (!logger) {
            injectLogger(target, exports.SERVICE_LOGGER_KEY);
        }
        descriptor.value = function (...args) {
            return tslib_1.__awaiter(this, void 0, void 0, function* () {
                logger = this[exports.SERVICE_LOGGER_KEY];
                try {
                    const result = yield originalMethod.apply(this, args);
                    if (opts.debug) {
                    }
                    return result;
                }
                catch (e) {
                    if (opts.debug) {
                    }
                    throw e;
                }
            });
        };
    };
}
exports.MethodLogger = MethodLogger;
function LogDecorator(params) {
    if (params) {
        if (!('bubble' in params)) {
            params.bubble = true;
        }
        if (!('logger' in params)) {
            params.logger = options_1.logger;
        }
    }
    else {
        params = {
            bubble: true,
            logger: options_1.logger,
        };
    }
    const { bubble, logger } = params;
    return (target, propertyKey, propertyDescriptor) => {
        const originalMethod = propertyDescriptor.value;
        propertyDescriptor.value = function (...args) {
            return tslib_1.__awaiter(this, void 0, void 0, function* () {
                try {
                    logger.log(`${target.constructor.name}.${propertyKey}(${args})`);
                    const result = yield originalMethod.apply(this, args);
                    let logResult = result;
                    if (typeof result === 'object') {
                        logResult = JSON.stringify(result);
                    }
                    logger.log(`Result of calling ${target.constructor.name}.${propertyKey}(${args}): ${logResult}`);
                    return result;
                }
                catch (error) {
                    const message = error instanceof Error ? error.message : 'UNKNOWN ERROR MESSAGE';
                    const stack = error instanceof Error ? error.stack : 'UNKNOWN STACK';
                    logger.error(`${target.constructor.name}.${propertyKey}(${args}): [${message}]`, stack);
                    if (bubble) {
                        throw error;
                    }
                }
            });
        };
    };
}
exports.LogDecorator = LogDecorator;
