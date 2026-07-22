import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';
import { CmsHealthIndicator } from './cms.health';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private cmsHealth: CmsHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([() => this.cmsHealth.isHealthy('cms-service')]);
  }
}
