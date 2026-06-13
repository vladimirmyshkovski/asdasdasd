import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { HttpModule } from '@nestjs/axios';
import config from './common/configs/config';
import { GelModule } from '@kvads/gel-module';
import { PostHogModule } from '@kvads/posthog-module';
import { SentryModule } from '@kvads/sentry-module';
import { NovuModule } from '@kvads/novu-module';
import { WalletModule } from './wallet/wallet.module';
import { LedgerModule } from './ledger/ledger.module';
import { PlanModule } from './plan/plan.module';
import { InvoiceModule } from './invoice/invoice.module';
import { NowPaymentsModule } from './nowpayments/nowpayments.module';

@Module({
  providers: [],
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST ?? 'localhost',
        port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
      },
    }),
    HttpModule,
    GelModule.register({ database: 'billing' }),
    PostHogModule.forRoot({
      apiKey: process.env.POSTHOG_API_KEY ?? '',
      host: process.env.POSTHOG_HOST ?? 'https://us.i.posthog.com',
    }),
    SentryModule.forRoot({}),
    NovuModule.forRoot({
      apiKey: process.env.NOVU_API_KEY ?? '',
    }),
    // 4 per-domain gRPC services — each implements its own controller from generated proto
    WalletModule,
    LedgerModule,
    PlanModule,
    InvoiceModule,
    NowPaymentsModule,
  ],
  exports: [],
})
export class AppModule {}
