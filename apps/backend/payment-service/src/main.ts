import { NestFactory } from '@nestjs/core';
import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    transport: Transport.GRPC,
    options: {
      url: 'localhost:4004',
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
