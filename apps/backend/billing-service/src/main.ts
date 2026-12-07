import { NestFactory } from '@nestjs/core';
import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './app.module';
import { initSentry } from '@kvads/sentry-module';

if (process.env.SENTRY_DSN) {
  initSentry({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
  });
}

async function bootstrap() {
  // gRPC-only service: createMicroservice avoids requiring an HTTP adapter
  // (@nestjs/platform-express is not shipped in the production image).
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    transport: Transport.GRPC,
    options: {
      url: '0.0.0.0:4005',
      package: 'billing',
      protoPath: [
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/billing/wallet.proto',
        ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/billing/ledger.proto',
        ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/billing/plan.proto',
        ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/billing/invoice.proto',
        ),
      ],
      loader: {
        includeDirs: [
          join(
            __dirname,
            '../node_modules/@kvads/proto/src/source/proto/billing',
          ),
        ],
      },
    },
  });

  await app.listen();
  console.log(
    'Billing service running on gRPC:4005 (4 services: Wallet/Ledger/Plan/Invoice)',
  );
}
bootstrap();
