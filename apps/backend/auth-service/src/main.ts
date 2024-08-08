import { NestFactory } from '@nestjs/core';
import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './app.module';
import { AUTH_PACKAGE_NAME } from './apps';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: AUTH_PACKAGE_NAME,
      protoPath: join(
        __dirname,
        '../node_modules/@kvads/proto/src/source/proto/auth/auth.proto',
      ),
      url: 'localhost:4001',
    },
  });
  await app.listen();
}
bootstrap();
