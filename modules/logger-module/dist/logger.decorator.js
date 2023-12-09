"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogDecorator = void 0;
const tslib_1 = require("tslib");
const options_1 = require("./options");
function LogDecorator(params) {
    if (params) {
        if (!("bubble" in params)) {
            params.bubble = true;
        }
        if (!("logger" in params)) {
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
                    if (typeof result === "object") {
                        logResult = JSON.stringify(result);
                    }
                    logger.log(`Result of calling ${target.constructor.name}.${propertyKey}(${args}): ${logResult}`);
                    return result;
                }
                catch (error) {
                    const message = error instanceof Error ? error.message : "UNKNOWN ERROR MESSAGE";
                    const stack = error instanceof Error ? error.stack : "UNKNOWN STACK";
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
