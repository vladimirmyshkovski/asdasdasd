import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { GrpcOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { options, transport } from './common';
import { join } from 'path';
declare const module: any;

async function bootstrap() {
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    transport: Transport.GRPC,
    options: {
      url: 'localhost:4002',
      package: 'cms',
      protoPath: [
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/cms/content.proto',
        ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/cms/publication.proto',
        ),
        join(
          __dirname,
          '../node_modules/@kvads/proto/src/source/proto/cms/plan.proto',
        ),
      ],
    },
  });

  app.useGlobalPipes(new ValidationPipe());

  await app.listen().catch((error) => {
    console.error(error);
  });
}
bootstrap();
