import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type {
  CorsConfig,
  SwaggerConfig,
} from './common/configs/config.interface';
import { AppModule } from './app.module';
import { json, urlencoded } from 'body-parser';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { GraphQLSchemaHost } from '@nestjs/graphql';
import { printSchema } from 'graphql';
import { join } from 'path';
import { writeFileSync } from 'fs';
import { initSentry } from '@kvads/sentry-module';

// Initialize Sentry before bootstrap
if (process.env.SENTRY_DSN) {
  initSentry({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
  });
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // const { schema } = app.get(GraphQLSchemaHost);
  // const { httpAdapter } = app.get(HttpAdapterHost);
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
    }),
  );
  // app.useGlobalFilters(new AllExceptionsFilter(httpAdapter));
  const configService = app.get(ConfigService);
  const corsConfig = configService.get<CorsConfig>('cors') as CorsConfig;
  const swaggerConfig = configService.get<SwaggerConfig>(
    'swagger',
  ) as SwaggerConfig;

  // Swagger Api
  if (swaggerConfig.enabled) {
    const options = new DocumentBuilder()
      .setTitle(swaggerConfig.title || 'KVAD API')
      .setDescription(swaggerConfig.description || 'KVAD API')
      .setVersion(swaggerConfig.version || '1.0')
      .addBearerAuth(
        {
          type: 'http',

          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .addApiKey(
        {
          type: 'apiKey',
          name: 'X-API-KEY',
          in: 'header',
          description:
            'Enter API key (e.g. kvads_xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)',
        },
        'api-key',
      )
      .build();
    const document = SwaggerModule.createDocument(app, options);

    SwaggerModule.setup(swaggerConfig.path || 'api', app, document);
  }

  app.use(json({ limit: '50mb', type: 'application/json' }));
  app.use(
    urlencoded({
      limit: '50mb',
      extended: true,
      parameterLimit: 100000,
      type: 'application/x-www-form-urlencoded',
    }),
  );

  // Cors
  if (corsConfig.enabled) {
    app.enableCors();
  }

  await app.startAllMicroservices();
  await app.listen(4000);
  /*
  if (module.hot) {
    module.hot.accept();
    module.hot.dispose(() => app.close());
  }
  */

  if (process.env.NODE_ENV === 'production') {
    const { schema } = app.get(GraphQLSchemaHost);
    writeFileSync(join(process.cwd(), `/src/schema.gql`), printSchema(schema));
  }
  app.use(helmet());
}
bootstrap();
