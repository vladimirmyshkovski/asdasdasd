import { NestFactory } from '@nestjs/core';
import { GrpcOptions } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { options } from './common';
import { lstatSync } from 'fs';
declare const module: any;

async function bootstrap() {
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    options,
  });

  console.log(lstatSync(options.protoPath[2]).birthtime);
  // app.useGlobalPipes(new ValidationPipe());

  await app.listen().catch((error) => {
    console.error(error);
  });

  if (module.hot) {
    module.hot.accept();
    module.hot.dispose(() => app.close());
  }
}
bootstrap();
