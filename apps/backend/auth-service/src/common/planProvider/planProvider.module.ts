import { Global, Module } from '@nestjs/common';
import { MockPlanProvider } from './mockPlanProvider';
import { PlanProvider } from './planProvider.types';

@Global()
@Module({
  providers: [
    {
      provide: PlanProvider,
      useClass: MockPlanProvider,
    },
  ],
  exports: [PlanProvider],
})
export class PlanProviderModule {}
