import { NestFactory } from '@nestjs/core';
import { GrpcOptions } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { options } from './common';
declare const module: any;

async function bootstrap() {
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    options,
  });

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
