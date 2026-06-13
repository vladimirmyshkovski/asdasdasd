import {
  Injectable,
  LoggerService as CommonLogger,
  ConsoleLogger,
  Scope,
} from '@nestjs/common';
import { Levels } from './levels';
import { Transport } from './transports';
import {} from '@nestjs/common';
import {
  createLogger,
  format,
  Logger as WinstonLogger,
  transport,
  transports as wTransports,
} from 'winston';
import { ILoggerConfig } from './logger.types';
import { InjectLoggerConfig } from './/utils/logger.inject';
import * as Sentry from '@sentry/node';
import * as path from 'path';
import * as util from 'util';
import * as LogstashTransport from 'winston3-logstash-transport';

const customFormat = format.combine(format.timestamp(), format.json());
// eslint-disable-next-line
const getParsedResult = (result: any) => {
  try {
    return JSON.stringify(result);
  } catch {
    return result;
  }
};

let isSentryInit = false;
let winstonLogger: WinstonLogger;
@Injectable()
export class LoggerService implements CommonLogger {
  logger: WinstonLogger;

  constructor(
    service: string,
    levels: Levels,
    transports: Transport[],
    exceptionHandlers: Transport[],
    rejectionHandlers: Transport[],
  ) {
    // super();
    this.logger = createLogger({
      levels,
      defaultMeta: {
        service,
      },
      transports,
      exceptionHandlers,
      rejectionHandlers,
    });
  }

  /**
   * write a 'log' level log.
   */
  log(message: any, ..._optionalparams: any[]) {
    this.logger.log('info', message, (value) => {
      console.log('after log in loggerservice', value);
    });
    // super.log(message, optionalparams);
  }

  /**
   * Write an 'error' level log.
   */
  error(
    message: any,
    _stack?: string,
    _context?: string,
    ..._optionalParams: any[]
  ) {
    this.logger.log('error', message, (value) => {
      console.log('after error in LoggerService', value);
    });
    // super.error(message, stack, context, optionalParams);
  }

  /**
   * Write a 'warn' level log.
   */
  warn(message: any, ..._optionalParams: any[]) {
    this.logger.log('warm', message, (value) => {
      console.log('after warm in LoggerService', value);
    });
    // super.warn(message, optionalParams);
  }

  /**
   * Write a 'debug' level log.
   */
  debug(message: any, ..._optionalParams: any[]) {
    this.logger.log('debug', message, (value) => {
      console.log('after debug in LoggerService', value);
    });
    // super.debug(message, optionalParams);
  }

  /**
   * Write a 'verbose' level log.
   */
  verbose(message: any, ..._optionalParams: any[]) {
    this.logger.log('verbose', message, (value) => {
      console.log('after verbose in LoggerService', value);
    });
    // super.verbose(message, optionalParams);
  }
}

@Injectable({ scope: Scope.TRANSIENT })
export class AppLogger extends ConsoleLogger {
  private readonly winstonLogger: WinstonLogger;
  private prefix?: string;

  constructor(
    @InjectLoggerConfig() private readonly loggerOptions: ILoggerConfig,
  ) {
    super();

    const { sentryDsn, logstashPort, logstashHost, logstashMode } =
      this.loggerOptions;

    if (sentryDsn && !isSentryInit) {
      Sentry.init({
        dsn: sentryDsn,

        // We recommend adjusting this value in production, or using tracesSampler
        // for finer control
        tracesSampleRate: 1.0,
        debug: false,
      });

      isSentryInit = true;
    }
    if (!winstonLogger) {
      const logsDist = path.resolve(loggerOptions.dist || 'logs');
      const transports: transport[] = [];
      const exceptionHandlers: transport[] = [];
      const rejectionHandlers: transport[] = [];
      if (process.env.NODE_ENV === 'development') {
        const fileTransport = new wTransports.File({
          filename: 'file.log',
          dirname: logsDist,
        });
        const exceptionsTransport = new wTransports.File({
          filename: 'exceptions.log',
          dirname: logsDist,
        });
        const rejectionTransport = new wTransports.File({
          filename: 'rejections.log',
          dirname: logsDist,
        });
        transports.push(new wTransports.Console(), fileTransport);
        exceptionHandlers.push(new wTransports.Console(), exceptionsTransport);
        rejectionHandlers.push(new wTransports.Console(), rejectionTransport);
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

      this.winstonLogger = createLogger({
        level: this.loggerOptions.level,
        format: customFormat,
        transports,
        exceptionHandlers,
        rejectionHandlers,
      });

      winstonLogger = this.winstonLogger;
      this.winstonLogger = winstonLogger;
    } else {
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

  //
  // eslint-disable-next-line
  debug(message: any, prefix?: string, ctx: object = {}) {
    const instanceName = prefix || this.prefix;

    if (instanceName) {
      super.debug(this.toString(message), instanceName);
    } else {
      super.debug(this.toString(message));
    }
    if (this.winstonLogger) {
      this.winstonLogger.debug(message, {
        prefix: prefix || this.prefix,
        ...ctx,
      });
    }
  }

  // eslint-disable-next-line
  debugMethod(ctx: { target: string; method: string; args: any; res: any }) {
    const message = `${ctx.method}(${getParsedResult(
      ctx.args,
    )}) => ${getParsedResult(ctx.res)}`;

    super.debug(message, ctx.target);
    if (this.winstonLogger) {
      this.winstonLogger.log('debug', `${ctx.target}${ctx.method}`, ctx);
    }
  }

  //

  // eslint-disable-next-line
  error(
    message: string,
    stack?: string,
    prefix?: string,
    opts: { sentry?: boolean } = { sentry: true },
  ) {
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

  // eslint-disable-next-line
  errorMethod(ctx: { target: string; method: string; args: any; err: Error }) {
    const message = `${ctx.method}(${getParsedResult(ctx.args)}) => ${
      ctx.err.message
    }`;

    super.error(message, ctx.target);
    if (this.winstonLogger) {
      this.winstonLogger.log('error', `${ctx.target}${ctx.method}`, ctx);
    }
  }

  //

  // eslint-disable-next-line
  warn(message: string, prefix?: string, ctx: object = {}) {
    const instanceName = prefix || this.prefix;

    if (instanceName) {
      super.warn(this.toString(message), instanceName);
    } else {
      super.warn(this.toString(message));
    }
    if (this.winstonLogger) {
      this.winstonLogger.warn(message, {
        prefix: prefix || this.prefix,
        ...ctx,
      });
    }
  }

  //

  log(message: string, prefix?: string, ctx: object = {}) {
    const instanceName = prefix || this.prefix;

    if (instanceName) {
      super.log(this.toString(message), instanceName);
    } else {
      super.log(this.toString(message));
    }
    if (this.winstonLogger) {
      this.winstonLogger.info(message, {
        prefix: prefix || this.prefix,
        ...ctx,
      });
    }
  }

  //

  public setupFrom(instanceName: string): void {
    this.setPrefix(instanceName);
  }

  public setPrefix(prefix: string): void {
    this.prefix = prefix;
  }
}
