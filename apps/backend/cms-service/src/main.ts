import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './app.module';
import { CMS_PACKAGE_NAME } from '@kvads/proto/target/cms/content/content.pb';
import { options } from './common';
import { OrganizationContextInterceptor } from './common/interceptors/organization-context.interceptor';
import { CorrelationIdInterceptor } from './common/interceptors/correlation-id.interceptor';
import { GlobalRpcExceptionFilter } from './common/filters/global-rpc-exception.filter';
import { resolveGrpcUrl } from './common/grpc-url';
import {
  resolveMetricsPort,
  startMetricsServer,
} from './common/metrics/rpc-metrics';
import { RpcMetricsInterceptor } from './common/metrics/rpc-metrics.interceptor';
import { initSentry } from '@kvads/sentry-module';
import { resolveGrpcServerCredentials } from '@kvads/common-module';

if (process.env.SENTRY_DSN) {
  initSentry({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
  });
}

async function bootstrap() {
  // mTLS on the internal gRPC port; undefined (plaintext) in dev/test,
  // fail-fast in production.
  const grpcCredentials = resolveGrpcServerCredentials();
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: [CMS_PACKAGE_NAME, 'grpc.health.v1'],
      protoPath: [
        join(__dirname, '../proto/health.proto'),
        ...options.protoPath,
      ],
      url: resolveGrpcUrl(),
      ...(grpcCredentials ? { credentials: grpcCredentials } : {}),
    },
  });

  app.enableShutdownHooks();
  app.useGlobalPipes(new ValidationPipe());
  app.useGlobalFilters(new GlobalRpcExceptionFilter());
  app.useGlobalInterceptors(
    new CorrelationIdInterceptor(),
    new RpcMetricsInterceptor(),
    new OrganizationContextInterceptor(),
  );

  const metricsPort = resolveMetricsPort();
  if (metricsPort) {
    startMetricsServer(metricsPort);
  }

  await app.listen();
}

bootstrap().catch((error) => {
  console.error('cms-service failed to start:', error);
  process.exit(1);
});
