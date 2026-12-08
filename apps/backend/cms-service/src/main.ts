import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { GrpcOptions } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { options, transport } from './common';
import { OrganizationContextInterceptor } from './common/interceptors/organization-context.interceptor';
import { initSentry } from '@kvads/sentry-module';

if (process.env.SENTRY_DSN) {
  initSentry({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
  });
}

async function bootstrap() {
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    transport,
    options,
  });

  app.useGlobalPipes(new ValidationPipe());
  app.useGlobalInterceptors(new OrganizationContextInterceptor());

  await app.listen().catch((error) => {
    console.error(error);
  });
}
bootstrap();
