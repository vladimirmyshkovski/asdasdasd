import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';
import { CmsHealthIndicator } from './cms.health';
import { AuthHealthIndicator } from './auth.health';
import { TelegramHealthIndicator } from './telegram.health';
import { PaymentHealthIndicator } from './payment.health';
import { BillingHealthIndicator } from './billing.health';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private cmsHealth: CmsHealthIndicator,
    private authHealth: AuthHealthIndicator,
    private telegramHealth: TelegramHealthIndicator,
    private paymentHealth: PaymentHealthIndicator,
    private billingHealth: BillingHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.cmsHealth.isHealthy('cms-service'),
      () => this.authHealth.isHealthy('auth-service'),
      () => this.telegramHealth.isHealthy('telegram-service'),
      () => this.paymentHealth.isHealthy('payment-service'),
      () => this.billingHealth.isHealthy('billing-service'),
    ]);
  }
}
