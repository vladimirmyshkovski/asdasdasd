import type { Config } from './config.interface';

function readPort(value: string | undefined, fallback: number): number {
  if (value === undefined || value === '') {
    return fallback;
  }
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid auth-service gRPC port: ${value}`);
  }
  return port;
}

const config: Config = {
  nest: {
    host:
      process.env.AUTH_SERVICE_HOST ??
      process.env.MESSAGE_SERVICE_HOST ??
      '0.0.0.0',
    port: readPort(
      process.env.AUTH_SERVICE_PORT ?? process.env.MESSAGE_SERVICE_PORT,
      4001,
    ),
  },
  cors: {
    enabled: false,
  },
  security: {
    expiresIn: '1d',
    refreshIn: '7d',
    bcryptSaltOrRound: 10,
  },
};

export default (): Config => config;
