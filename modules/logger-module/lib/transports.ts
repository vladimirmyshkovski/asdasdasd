import { transports as wTransports } from 'winston';
import { ElasticsearchTransport } from 'winston-elasticsearch';

export type Transport =
  | typeof wTransports.Console
  | typeof wTransports.File
  | ElasticsearchTransport;

export const getTransports = () => {
  const defaultTransports: Transport[] = [];
  const productionTransports = defaultTransports;
  if (process.env.NODE_ENV === 'production') {
    const elasticSearchTransportOptions = {
      level: process.env.LOGGING_LEVEL || 'info',
      clientOpts: {
        node: process.env.LOGGING_NODE,
        host: process.env.LOGGING_HOST,
      },
      transformer: (logData) => {
        return {
          '@timestamp': new Date().getTime(),
          severity: logData.level,
          message: `[${logData.level}] LOG Message: ${logData.message}`,
          fields: {},
        };
      },
    };
    const elasticSearchTransport = new ElasticsearchTransport(
      elasticSearchTransportOptions,
    );
    productionTransports.push(elasticSearchTransport);
    return productionTransports;
  }
  const consoleTransport = new wTransports.Console({ level: 'info' });

  const fileTransport = new wTransports.File({ filename: 'file.log' });

  const devTransports = defaultTransports.concat([
    consoleTransport,
    fileTransport,
  ]);
  return devTransports;
};
