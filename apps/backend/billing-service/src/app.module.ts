import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { HttpModule } from '@nestjs/axios';
import { config } from './common/configs/config';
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
    ConfigModule.forRoot({ isGlobal: true, load: [() => config] }),
    BullModule.forRoot({
      redis: {
        host: config.redis.host,
        port: config.redis.port,
      },
    }),
    HttpModule,
    GelModule.register({ database: config.database }),
    PostHogModule.forRoot({
      apiKey: config.posthog.apiKey,
      host: config.posthog.host,
    }),
    SentryModule.forRoot({}),
    NovuModule.forRoot({
      apiKey: config.novu.apiKey,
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
