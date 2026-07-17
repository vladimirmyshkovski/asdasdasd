import { Transport } from '@nestjs/microservices';

export interface Config {
  nest: NestConfig;
  cors: CorsConfig;
  swagger: SwaggerConfig;
  security: SecurityConfig;
}

export interface NestConfig {
  port: number;
}

export interface CorsConfig {
  enabled: boolean;
  /**
   * Explicit origin allowlist. Empty array = CORS effectively disabled
   * even if `enabled: true` (origin: false).
   *
   * Set via `CORS_ALLOWED_ORIGINS` env var (comma-separated, e.g.
   * `https://app.kvads.com,https://staging.kvads.com`).
   */
  allowedOrigins: string[];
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

export interface MinioConfig {
  endPoint: string;
  port: string;
  useSSL: boolean;
  accessKey: string;
  secretKey: string;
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
