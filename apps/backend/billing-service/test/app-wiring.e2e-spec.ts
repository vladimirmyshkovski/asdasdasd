import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';

/**
 * Regression guard for the billing-service DI graph.
 *
 * Domain modules previously imported the bare `GelModule` (no providers) and
 * `AppModule` registered a plain `{ database }` object as `GEL_CLIENT`, so
 * `GelService` could not resolve and the service failed to boot. Compiling the
 * real AppModule instantiates every provider and catches that class of defect
 * without opening a Gel connection (onModuleInit is not called by compile()).
 */
describe('Billing AppModule wiring (e2e)', () => {
  it('compiles the real AppModule with all domain providers', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    expect(moduleRef).toBeDefined();
    await moduleRef.close();
  });
});
