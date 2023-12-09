import { Transport } from '@nestjs/microservices';

export interface Config {
  nest: NestConfig;
  cors: CorsConfig;
  security: SecurityConfig;
}

export interface NestConfig {
  host: string;
  port: number;
}

export interface CorsConfig {
  enabled: boolean;
}

export interface SecurityConfig {
  expiresIn: string;
  refreshIn: string;
  bcryptSaltOrRound: string | number;
}

export interface BaseServiceConfig {
  name: string;
  host?: string;
  port?: number;
  package?: string;
  protoPath?: string;
  url: string;
  transport: Transport.GRPC | Transport.RMQ;
}

export interface MessageServiceConfig extends BaseServiceConfig {
  urls: string[];
  queue: string;
  durable: boolean;
  smsService: SMSServiceConfig;
  emailService: EmailServiceConfig;
}

export interface SMSServiceConfig {
  accountSid: string;
  authToken: string;
  senderNumber: string;
}

export interface EmailServiceConfig {
  senderEmail: string;
}
