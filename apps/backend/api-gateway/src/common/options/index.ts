import { join } from 'path';
import { Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { BaseServiceConfig } from '../configs/config.interface';
export * from './client.options';

export const getClientProxyFactoryOptions = (
  config: ConfigService<BaseServiceConfig>,
) => ({
  transport: config.get('transport'),
  options: {
    url: config.get('url'),
    package: config.get('package'),
    protoPath: config.get('protoPath'),
  },
});

const getHostByEnv = (): string => {
  if (process.env.NODE_ENV === 'production') {
    return '';
  } else {
    return 'localhost';
  }
};

const host = getHostByEnv();

const options = {
  AdService: {
    host,
    port: 1233,
  },
  UserService: {
    host,
    port: 4001,
  },
  PaymentService: {
    host,
    port: 1236,
  },
  MessageService: {
    host,
    port: 1238,
  },
  AuthService: {
    host,
    port: 4001,
  },
  ContentService: {
    host,
    port: 4002,
  },
  PlanService: {
    host,
    port: 4002,
  },
  PublicationService: {
    host,
    port: 4002,
  },
  TelegramAppService: {
    host,
    port: 4003,
  },
  TelegramBotService: {
    host,
    port: 4003,
  },
  TelegramChannelService: {
    host,
    port: 4003,
  },
  TelegramPostService: {
    host,
    port: 4003,
  },
  TelegramService: {
    host,
    port: 4003,
  },
};

export const getPackage = (name: keyof typeof options) =>
  name.split('Service')[0].toLowerCase();

export const getProtoPath = (
  name: keyof typeof options,
  prefix = '../../../proto',
) => {
  const packageName = getPackage(name);
  return join(`${prefix}/${packageName}.proto`);
};

export const getServiceURL = (name: keyof typeof options) => {
  const { host, port } = getServicesOptions(name);
  return `${host}:${port}`;
};

export const getServicesOptions = (name: keyof typeof options) => {
  return options[name];
};

export const getGRPCOptions = (
  name: keyof typeof options,
  prefix = '../../../',
) => {
  const protoPath = getProtoPath(name, prefix);
  const url = getServiceURL(name);
  return {
    url,
    package: getPackage(name),
    protoPath,
  };
};

export const getClientsOptions = (name: keyof typeof options) => {
  const transport = Transport.GRPC;
  const options = getGRPCOptions(name);
  return {
    name,
    transport,
    options,
  };
};
