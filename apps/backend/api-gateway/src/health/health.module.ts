import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health.controller';
import { CmsHealthIndicator } from './cms.health';
import { AuthHealthIndicator } from './auth.health';
import { TelegramHealthIndicator } from './telegram.health';
import { PaymentHealthIndicator } from './payment.health';
import { BillingHealthIndicator } from './billing.health';

@Module({
  imports: [TerminusModule],
  controllers: [HealthController],
  providers: [
    CmsHealthIndicator,
    AuthHealthIndicator,
    TelegramHealthIndicator,
    PaymentHealthIndicator,
    BillingHealthIndicator,
  ],
})
export class HealthModule {}
