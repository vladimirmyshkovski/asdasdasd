"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = exports.getLogger = exports.LOGGER_NAME = exports.ClassLoggerDecorator = exports.MethodLoggerDecorator = void 0;
const common_1 = require("@nestjs/common");
var logger_decorator_1 = require("./logger.decorator");
Object.defineProperty(exports, "MethodLoggerDecorator", { enumerable: true, get: function () { return logger_decorator_1.MethodLoggerDecorator; } });
Object.defineProperty(exports, "ClassLoggerDecorator", { enumerable: true, get: function () { return logger_decorator_1.ClassLoggerDecorator; } });
exports.LOGGER_NAME = "Logger";
const getLogger = (name = exports.LOGGER_NAME) => {
    var _a;
    return ((_a = process.env.NODE_ENV) === null || _a === void 0 ? void 0 : _a.startsWith("dev"))
        ? new common_1.ConsoleLogger(name)
        : new common_1.ConsoleLogger(name);
};
exports.getLogger = getLogger;
exports.logger = (0, exports.getLogger)(exports.LOGGER_NAME);
