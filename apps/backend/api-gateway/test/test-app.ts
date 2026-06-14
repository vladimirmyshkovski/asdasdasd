/**
 * E2E test app factory.
 *
 * Creates a NestJS application backed by the real AppModule so every test
 * exercises the full stack — controllers, guards, pipes, interceptors, and
 * gRPC service clients.
 *
 * Prerequisites
 * -------------
 * The auth gRPC service must be reachable on `localhost:4001`.  The simplest
 * way is via the companion docker-compose:
 *
 *   docker compose -f test/docker-compose.e2e.yaml up -d
 *   pnpm run test:e2e
 *   docker compose -f test/docker-compose.e2e.yaml down
 *
 * JWT tokens
 * ----------
 * Guarded endpoints require a valid JWT.  `getTestToken()` signs a throw-away
 * payload with the same secret used in production (from ConfigService).
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { JwtService } from '@nestjs/jwt';

/**
 * Build and initialise a full NestJS application for e2e testing.
 */
export async function createTestApp(): Promise<INestApplication> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();

  // Apply the same global pipes as main.ts
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.init();
  return app;
}

/**
 * Sign a test JWT for a given account UUID.
 * Uses the application's real JwtService so the token is valid against the
 * same secret and strategy used in production.
 */
export function getTestToken(
  app: INestApplication,
  accountId = '00000000-0000-0000-0000-000000000001',
): string {
  const jwtService = app.get(JwtService);
  return jwtService.sign({ sub: accountId });
}
