import { transports as wTransports } from 'winston';
import { ElasticsearchTransport } from 'winston-elasticsearch';
export type Transport = typeof wTransports.Console | typeof wTransports.File | ElasticsearchTransport;
export declare const getTransports: () => Transport[];
