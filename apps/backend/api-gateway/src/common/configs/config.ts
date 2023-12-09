import { Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AUTH_PACKAGE_NAME, AUTH_SERVICE_NAME } from '../../auth/auth.pb';
import type { Config } from './config.interface';

const config: Config = {
  nest: {
    port: 3000,
  },
  cors: {
    enabled: true,
  },
  swagger: {
    enabled: true,
    title: 'KVADS',
    description: '',
    version: '1.0',
    path: 'api',
  },
  security: {
    expiresIn: '1d',
    refreshIn: '7d',
    bcryptSaltOrRound: 10,
  },
  auth: {
    name: AUTH_SERVICE_NAME,
    host: AUTH_PACKAGE_NAME,
    port: 4000,
    package: AUTH_PACKAGE_NAME,
    protoPath: join(`../../proto/${AUTH_PACKAGE_NAME}.proto`),
    url: '',
    transport: Transport.GRPC,
  },
};

export default (): Config => config;
