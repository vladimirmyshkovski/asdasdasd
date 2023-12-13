import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { GrpcOptions } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { options, transport } from './common';
declare const module: any;

async function bootstrap() {
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    transport,
    options,
  });

  app.useGlobalPipes(new ValidationPipe());

  await app.listen().catch((error) => {
    console.error(error);
  });
}
bootstrap();
