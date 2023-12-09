"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggerModule = void 0;
const tslib_1 = require("tslib");
const common_1 = require("@nestjs/common");
const logger_service_1 = require("./logger.service");
let LoggerModule = class LoggerModule {
};
LoggerModule = tslib_1.__decorate([
    (0, common_1.Module)({
        imports: [],
        controllers: [],
        providers: [logger_service_1.LoggerService],
        exports: [logger_service_1.LoggerService],
    })
], LoggerModule);
exports.LoggerModule = LoggerModule;
