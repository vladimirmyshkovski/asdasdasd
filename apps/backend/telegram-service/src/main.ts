import { NestFactory } from '@nestjs/core';
import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    transport: Transport.GRPC,
    options: {
      url: 'localhost:4003',
      package: 'telegram',
      protoPath: [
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
}
bootstrap();
