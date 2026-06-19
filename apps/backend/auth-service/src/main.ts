import { NestFactory } from '@nestjs/core';
import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './app.module';
import { AUTH_PACKAGE_NAME } from './auth';
import { initSentry } from '@kvads/sentry-module';

if (process.env.SENTRY_DSN) {
  initSentry({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
  });
}

const AUTH_PROTO_PATHS = [
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/account.proto',
  ),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/organization.proto',
  ),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/team.proto',
  ),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/member.proto',
  ),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/customrole.proto',
  ),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/invitation.proto',
  ),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/apikey.proto',
  ),
];

async function bootstrap() {
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: AUTH_PACKAGE_NAME,
      protoPath: AUTH_PROTO_PATHS,
      url: '0.0.0.0:4001',
    },
  });
  await app.listen();
}
bootstrap();
