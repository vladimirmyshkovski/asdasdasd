"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggerService = void 0;
const tslib_1 = require("tslib");
const winston_1 = require("winston");
const common_1 = require("@nestjs/common");
let LoggerService = class LoggerService extends common_1.ConsoleLogger {
    constructor(service, levels, transports, exceptionHandlers, rejectionHandlers) {
        super();
        this.logger = (0, winston_1.createLogger)({
            levels,
            defaultMeta: {
                service,
            },
            transports,
            exceptionHandlers,
            rejectionHandlers,
        });
    }
};
LoggerService = tslib_1.__decorate([
    (0, common_1.Injectable)(),
    tslib_1.__metadata("design:paramtypes", [String, Object, Array, Array, Array])
], LoggerService);
exports.LoggerService = LoggerService;
