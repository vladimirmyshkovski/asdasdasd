import { NestFactory } from '@nestjs/core';
import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './';
import { initSentry } from '@kvads/sentry-module';
import { GlobalRpcExceptionFilter } from './common/filters/global-rpc-exception.filter';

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
      url: '0.0.0.0:4003',
      package: ['telegram', 'grpc.health.v1'],
      protoPath: [
        join(__dirname, '../proto/health.proto'),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/telegram/app.proto',
        ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/telegram/channel.proto',
        ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/telegram/post.proto',
        ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/telegram/bot.proto',
        ),
        // join(
        //   __dirname,
        //   '../node_modules/@kvads/proto/src/source/proto/telegram/legacyauth.proto',
        // ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/telegram/auth.proto',
        ),
      ],
    },
  });
  await app.listen();
  app.useGlobalFilters(new GlobalRpcExceptionFilter());
}
bootstrap();
