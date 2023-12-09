import { ModuleMetadata, Type } from '@nestjs/common/interfaces';
import { transport } from 'winston';
export interface ILoggerConfig {
    level: string;
    dist?: string;
    color?: boolean;
    sentryDsn?: string;
    transports?: transport[];
    exceptionHandlers?: transport[];
    rejectionHandlers?: transport[];
    logstashHost?: string;
    logstashPort?: number;
    logstashMode?: 'udp';
}
export interface ILoggerOptionsFactory {
    createLoggerOptions(): Promise<ILoggerConfig> | ILoggerConfig;
}
export interface ILoggerAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
    name?: string;
    useExisting?: Type<ILoggerOptionsFactory>;
    useFactory?: (...args: any[]) => Promise<ILoggerConfig> | ILoggerConfig;
    inject?: any[];
}
