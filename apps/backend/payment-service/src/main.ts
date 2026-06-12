import { NestFactory } from '@nestjs/core';
import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './';
import { initSentry } from '@kvads/sentry-module';

if (process.env.SENTRY_DSN) {
  initSentry({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
  });
}

async function bootstrap() {
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    transport: Transport.GRPC,
    options: {
      url: '0.0.0.0:4004',
      package: 'payment',
      protoPath: [
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/payment/invoice.proto',
        ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/payment/plan.proto',
        ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/payment/operation.proto',
        ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/payment/currency.proto',
        ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/payment/amount.proto',
        ),
      ],
    },
  });
  await app.listen();
}
bootstrap();
