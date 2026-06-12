import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { PaymentInvoiceModule } from './invoice';
import { PaymentPlanModule } from './plan';
import { PaymentGatewayModule } from './gateway';
import { config } from './common';
import { PaymentOperationModule } from './operation';
import { PaymentCurrencyModule } from './currency';
import { PaymentAmountModule } from './amount';
import { PostHogModule } from '@kvads/posthog-module';
import { SentryModule } from '@kvads/sentry-module';
import { NovuModule } from '@kvads/novu-module';

@Module({
  providers: [],
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    BullModule.forRoot({
      redis: {
        host: 'localhost',
        port: 6379,
      },
    }),
    PostHogModule.forRoot({
      apiKey: process.env.POSTHOG_API_KEY ?? '',
      host: process.env.POSTHOG_HOST ?? 'https://us.i.posthog.com',
    }),
    SentryModule.forRoot({}),
    NovuModule.forRoot({
      apiKey: process.env.NOVU_API_KEY ?? '',
    }),
    PaymentInvoiceModule,
    PaymentGatewayModule,
    PaymentOperationModule,
    PaymentPlanModule,
    PaymentCurrencyModule,
    PaymentAmountModule,
  ],
  exports: [],
})
export class AppModule {}
