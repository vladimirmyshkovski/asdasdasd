import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health.controller';
import { CmsHealthIndicator } from './cms.health';

@Module({
  imports: [TerminusModule],
  controllers: [HealthController],
  providers: [CmsHealthIndicator],
})
export class HealthModule {}
