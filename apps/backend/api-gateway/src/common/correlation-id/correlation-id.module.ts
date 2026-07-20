import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { CorrelationIdInterceptor } from './correlation-id.interceptor';

/**
 * Wires the `CorrelationIdInterceptor` as a global Nest APP_INTERCEPTOR so
 * every HTTP request passes through it. Module-only (not @Global) is fine
 * because APP_INTERCEPTOR providers are hoisted by Nest to the root scope
 * regardless of the declaring module.
 *
 * Why module-scoped and not inlined into AppModule: keeps all
 * correlation-id-related code under `common/correlation-id/` so a single
 * `git mv` (or symlink) lets the team extract it into its own shared
 * library later if other services adopt the same pattern.
 */
@Module({
  providers: [
    CorrelationIdInterceptor,
    {
      provide: APP_INTERCEPTOR,
      useExisting: CorrelationIdInterceptor,
    },
  ],
})
export class CorrelationIdModule {}
