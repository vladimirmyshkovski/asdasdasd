"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppLogger = exports.LoggerService = void 0;
const tslib_1 = require("tslib");
const common_1 = require("@nestjs/common");
const winston_1 = require("winston");
const logger_inject_1 = require(".//utils/logger.inject");
const Sentry = require("@sentry/node");
const path = require("path");
const util = require("util");
const LogstashTransport = require("winston3-logstash-transport");
const customFormat = winston_1.format.combine(winston_1.format.timestamp(), winston_1.format.json());
const getParsedResult = (result) => {
    try {
        return JSON.stringify(result);
    }
    catch (_a) {
        return result;
    }
};
let isSentryInit = false;
let winstonLogger;
let LoggerService = class LoggerService {
    constructor(service, levels, transports, exceptionHandlers, rejectionHandlers) {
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
    log(message, ...optionalparams) {
        this.logger.log('info', message, (value) => {
            console.log('after log in loggerservice', value);
        });
    }
    error(message, stack, context, ...optionalParams) {
        this.logger.log('error', message, (value) => {
            console.log('after error in LoggerService', value);
        });
    }
    warn(message, ...optionalParams) {
        this.logger.log('warm', message, (value) => {
            console.log('after warm in LoggerService', value);
        });
    }
    debug(message, ...optionalParams) {
        this.logger.log('debug', message, (value) => {
            console.log('after debug in LoggerService', value);
        });
    }
    verbose(message, ...optionalParams) {
        this.logger.log('verbose', message, (value) => {
            console.log('after verbose in LoggerService', value);
        });
    }
};
LoggerService = tslib_1.__decorate([
    (0, common_1.Injectable)(),
    tslib_1.__metadata("design:paramtypes", [String, Object, Array, Array, Array])
], LoggerService);
exports.LoggerService = LoggerService;
let AppLogger = class AppLogger extends common_1.ConsoleLogger {
    constructor(loggerOptions) {
        super();
        this.loggerOptions = loggerOptions;
        const { sentryDsn, logstashPort, logstashHost, logstashMode } = this.loggerOptions;
        if (sentryDsn && !isSentryInit) {
            Sentry.init({
                dsn: sentryDsn,
                tracesSampleRate: 1.0,
                debug: false,
            });
            isSentryInit = true;
        }
        if (!winstonLogger) {
            const logsDist = path.resolve(loggerOptions.dist || 'logs');
            const transports = [];
            const exceptionHandlers = [];
            const rejectionHandlers = [];
            if (process.env.NODE_ENV === 'development') {
                const fileTransport = new winston_1.transports.File({
                    filename: 'file.log',
                    dirname: logsDist,
                });
                const exceptionsTransport = new winston_1.transports.File({
                    filename: 'exceptions.log',
                    dirname: logsDist,
                });
                const rejectionTransport = new winston_1.transports.File({
                    filename: 'rejections.log',
                    dirname: logsDist,
                });
                transports.push(new winston_1.transports.Console(), fileTransport);
                exceptionHandlers.push(new winston_1.transports.Console(), exceptionsTransport);
                rejectionHandlers.push(new winston_1.transports.Console(), rejectionTransport);
            }
            if (logstashPort && logstashMode && logstashHost) {
                const logstash = new LogstashTransport({
                    port: logstashPort,
                    mode: logstashMode,
                    host: logstashHost,
                });
                transports.push(logstash);
            }
            if (loggerOptions.transports) {
                transports.push(...loggerOptions.transports);
            }
            if (loggerOptions.exceptionHandlers) {
                exceptionHandlers.push(...loggerOptions.exceptionHandlers);
            }
            if (loggerOptions.rejectionHandlers) {
                exceptionHandlers.push(...rejectionHandlers);
            }
            this.winstonLogger = (0, winston_1.createLogger)({
                level: this.loggerOptions.level,
                format: customFormat,
                transports,
                exceptionHandlers,
                rejectionHandlers,
            });
            winstonLogger = this.winstonLogger;
            this.winstonLogger = winstonLogger;
        }
        else {
            this.winstonLogger = winstonLogger;
        }
    }
    toString(data) {
        return typeof data === 'string'
            ? data
            : '\n' +
                util.inspect(data, {
                    depth: 5,
                    colors: this.loggerOptions.color,
                    breakLength: 120,
                    compact: 7,
                    sorted: true,
                });
    }
    debug(message, prefix, ctx = {}) {
        const instanceName = prefix || this.prefix;
        if (instanceName) {
            super.debug(this.toString(message), instanceName);
        }
        else {
            super.debug(this.toString(message));
        }
        if (this.winstonLogger) {
            this.winstonLogger.debug(message, Object.assign({ prefix: prefix || this.prefix }, ctx));
        }
    }
    debugMethod(ctx) {
        const message = `${ctx.method}(${getParsedResult(ctx.args)}) => ${getParsedResult(ctx.res)}`;
        super.debug(message, ctx.target);
        if (this.winstonLogger) {
            this.winstonLogger.log('debug', `${ctx.target}${ctx.method}`, ctx);
        }
    }
    error(message, stack, prefix, opts = { sentry: true }) {
        const instanceName = prefix || this.prefix;
        super.error(this.toString(message), stack, instanceName || undefined);
        if (this.winstonLogger) {
            this.winstonLogger.error(message, { prefix, stack });
        }
        if (this.loggerOptions.sentryDsn && opts.sentry) {
            Sentry.captureMessage(message, {
                extra: { stack },
                tags: { prefix: prefix || this.prefix },
            });
        }
    }
    errorMethod(ctx) {
        const message = `${ctx.method}(${getParsedResult(ctx.args)}) => ${ctx.err.message}`;
        super.error(message, ctx.target);
        if (this.winstonLogger) {
            this.winstonLogger.log('error', `${ctx.target}${ctx.method}`, ctx);
        }
    }
    warn(message, prefix, ctx = {}) {
        const instanceName = prefix || this.prefix;
        if (instanceName) {
            super.warn(this.toString(message), instanceName);
        }
        else {
            super.warn(this.toString(message));
        }
        if (this.winstonLogger) {
            this.winstonLogger.warn(message, Object.assign({ prefix: prefix || this.prefix }, ctx));
        }
    }
    log(message, prefix, ctx = {}) {
        const instanceName = prefix || this.prefix;
        if (instanceName) {
            super.log(this.toString(message), instanceName);
        }
        else {
            super.log(this.toString(message));
        }
        if (this.winstonLogger) {
            this.winstonLogger.info(message, Object.assign({ prefix: prefix || this.prefix }, ctx));
        }
    }
    setupFrom(instanceName) {
        this.setPrefix(instanceName);
    }
    setPrefix(prefix) {
        this.prefix = prefix;
    }
};
AppLogger = tslib_1.__decorate([
    (0, common_1.Injectable)({ scope: common_1.Scope.TRANSIENT }),
    tslib_1.__param(0, (0, logger_inject_1.InjectLoggerConfig)()),
    tslib_1.__metadata("design:paramtypes", [Object])
], AppLogger);
exports.AppLogger = AppLogger;
