import { NestFactory } from '@nestjs/core';
import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    transport: Transport.GRPC,
    options: {
      url: 'localhost:4022',
      package: 'telegram',
      protoPath: [
        join(__dirname, '../../../../proto/telegram/app.proto'),
        join(__dirname, '../../../../proto/telegram/auth.proto'),
        join(__dirname, '../../../../proto/telegram/bot.proto'),
        join(__dirname, '../../../../proto/telegram/channel.proto'),
        join(__dirname, '../../../../proto/telegram/post.proto'),
      ],
    },
  });
  await app.listen();
}
bootstrap();
