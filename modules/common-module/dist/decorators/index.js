"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = exports.getLogger = exports.LOGGER_NAME = exports.ClassLoggerDecorator = exports.MethodLoggerDecorator = void 0;
const common_1 = require("@nestjs/common");
var logger_decorator_1 = require("./logger.decorator");
Object.defineProperty(exports, "MethodLoggerDecorator", { enumerable: true, get: function () { return logger_decorator_1.MethodLoggerDecorator; } });
Object.defineProperty(exports, "ClassLoggerDecorator", { enumerable: true, get: function () { return logger_decorator_1.ClassLoggerDecorator; } });
exports.LOGGER_NAME = "Logger";
const getLogger = (name = exports.LOGGER_NAME) => process.env.NODE_ENV?.startsWith("dev")
    ? new common_1.ConsoleLogger(name)
    : new common_1.ConsoleLogger(name);
exports.getLogger = getLogger;
exports.logger = (0, exports.getLogger)(exports.LOGGER_NAME);
