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
import { HttpAdapterHost } from '@nestjs/core';
import { GraphQLSchemaHost } from '@nestjs/graphql';
import { printSchema } from 'graphql';
import { join } from 'path';
import { writeFileSync } from 'fs';
import { initSentry } from '@kvads/sentry-module';
import { correlationIdMiddleware } from './common/middleware/correlation-id.middleware';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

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

  // Security headers — must be first so response headers are set even
  // for malformed-request rejections thrown by body parsers below.
  app.use(helmet());

  // Per-request correlation ID — must be first so every other middleware/
  // filter/guard can read the value from `req.correlationId` or
  // `req.headers['x-request-id']`.
  app.use(correlationIdMiddleware);

  const httpAdapterHost = app.get(HttpAdapterHost);
  app.useGlobalFilters(new AllExceptionsFilter(httpAdapterHost));

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      // Strip unknown properties instead of silently passing them through
      // (prevents accidental mass-assignment attacks when DTO evolves).
      whitelist: true,
      // Reject unknown properties with 400 instead of stripping them — keeps
      // the contract explicit at the API boundary.
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  const configService = app.get(ConfigService);
  const corsConfig = configService.get<CorsConfig>('cors') as CorsConfig;
  const swaggerConfig = configService.get<SwaggerConfig>(
    'swagger',
  ) as SwaggerConfig;
  const nestConfig = configService.get<{ port: number }>('nest') as {
    port: number;
  };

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
    if (corsConfig.allowedOrigins.length > 0) {
      // Explicit origin allowlist — set `Access-Control-Allow-Origin` to
      // the matching origin instead of `*`. Without this the previous
      // `app.enableCors()` call served `*` to every request, which is
      // unsafe in production behind credentials.
      app.enableCors({
        origin: (
          origin: string | undefined,
          callback: (err: Error | null, allow?: boolean) => void,
        ) => {
          if (!origin || corsConfig.allowedOrigins.includes(origin)) {
            callback(null, true);
          } else {
            callback(new Error(`Origin ${origin} not allowed by CORS`));
          }
        },
        credentials: true,
      });
    } else {
      // Empty allowlist = CORS effectively disabled (no
      // Access-Control-Allow-Origin header echoed). Operators must
      // populate CORS_ALLOWED_ORIGINS to enable cross-origin requests.
      app.enableCors({ origin: false });
    }
  }

  await app.startAllMicroservices();
  await app.listen(nestConfig.port);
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
}
bootstrap();
