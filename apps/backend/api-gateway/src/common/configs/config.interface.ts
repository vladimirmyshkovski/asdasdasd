import { Transport } from '@nestjs/microservices';

export interface Config {
  nest: NestConfig;
  cors: CorsConfig;
  swagger: SwaggerConfig;
  security: SecurityConfig;
  // mailer: MailerConfig;
  auth: AuthServiceConfig;
}

export interface NestConfig {
  port: number;
}

export interface CorsConfig {
  enabled: boolean;
}

export interface SwaggerConfig {
  enabled: boolean;
  title: string;
  description: string;
  version: string;
  path: string;
}

export interface SecurityConfig {
  expiresIn: string;
  refreshIn: string;
  bcryptSaltOrRound: string | number;
}
export interface MailerConfig {
  transport: {
    host: string;
    pool?: boolean;
    port?: number;
    maxConnections: number;
    rateDelta: number;
    rateLimit: number;
    secure?: boolean;
    auth?: {
      username: string;
      password: string;
    };
  };
}

export interface BaseServiceConfig {
  name: string;
  host?: string;
  port?: number;
  package?: string;
  protoPath?: string;
  url: string;
  transport: Transport.RMQ | Transport.GRPC;
}

export interface AuthServiceConfig extends BaseServiceConfig {}

export type PasswordServiceConfig = BaseServiceConfig;
