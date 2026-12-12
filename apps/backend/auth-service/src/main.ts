import { NestFactory } from '@nestjs/core';
import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './app.module';
import { AUTH_PACKAGE_NAME } from './auth';
import { initSentry } from '@kvads/sentry-module';
import { resolveGrpcServerCredentials } from '@kvads/common-module';
import { GlobalRpcExceptionFilter } from './common/filters/global-rpc-exception.filter';
import { GrpcDeadlineInterceptor } from './common/interceptors/grpc-deadline.interceptor';
import { InternalContextInterceptor } from './common/interceptors/internal-context.interceptor';
import {
  resolveMetricsPort,
  startMetricsServer,
} from './common/metrics/rpc-metrics';
import { RpcMetricsInterceptor } from './common/metrics/rpc-metrics.interceptor';

if (process.env.SENTRY_DSN) {
  initSentry({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
  });
}

const AUTH_PROTO_PATHS = [
  join(__dirname, '../proto/health.proto'),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/account.proto',
  ),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/organization.proto',
  ),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/team.proto',
  ),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/member.proto',
  ),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/customrole.proto',
  ),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/invitation.proto',
  ),
  join(
    __dirname,
    '../node_modules/@kvads/proto/src/source/proto/auth/apikey.proto',
  ),
];

function resolveGrpcUrl(): string {
  const host =
    process.env.AUTH_SERVICE_HOST ??
    process.env.MESSAGE_SERVICE_HOST ??
    '0.0.0.0';
  const port = Number(
    process.env.AUTH_SERVICE_PORT ?? process.env.MESSAGE_SERVICE_PORT ?? 4001,
  );
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid auth-service gRPC port: ${port}`);
  }
  return `${host}:${port}`;
}

async function bootstrap() {
  // mTLS on the internal gRPC port; undefined (plaintext) in dev/test,
  // fail-fast in production.
  const grpcCredentials = resolveGrpcServerCredentials();
  const app = await NestFactory.createMicroservice<GrpcOptions>(AppModule, {
    transport: Transport.GRPC as Transport.GRPC,
    options: {
      package: [AUTH_PACKAGE_NAME, 'grpc.health.v1'],
      protoPath: AUTH_PROTO_PATHS,
      url: resolveGrpcUrl(),
      ...(grpcCredentials ? { credentials: grpcCredentials } : {}),
    },
  });
  app.enableShutdownHooks();
  app.useGlobalFilters(new GlobalRpcExceptionFilter());
  // Signature enforcement is opt-in outside production so `start:dev` works
  // without the shared secret; a production image without it must not boot.
  const internalContextSecret = process.env.INTERNAL_CONTEXT_SECRET;
  if (!internalContextSecret && process.env.NODE_ENV === 'production') {
    throw new Error('INTERNAL_CONTEXT_SECRET is required in production');
  }
  const interceptors = [
    new GrpcDeadlineInterceptor(),
    new RpcMetricsInterceptor(),
  ];
  if (internalContextSecret) {
    interceptors.push(new InternalContextInterceptor(internalContextSecret));
  } else {
    console.warn(
      'INTERNAL_CONTEXT_SECRET is not set: organization-scoped RPCs are not signature-verified',
    );
  }
  app.useGlobalInterceptors(...interceptors);
  const metricsPort = resolveMetricsPort();
  if (metricsPort) {
    startMetricsServer(metricsPort);
  }
  await app.listen();
}
bootstrap();
