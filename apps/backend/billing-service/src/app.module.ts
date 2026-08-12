import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { config } from './common/configs/config';
import { GelModule } from '@kvads/gel-module';
import { WalletModule } from './wallet/wallet.module';
import { LedgerModule } from './ledger/ledger.module';
import { PlanModule } from './plan/plan.module';
import { InvoiceModule } from './invoice/invoice.module';
import { NowPaymentsModule } from './nowpayments/nowpayments.module';

@Module({
  providers: [],
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [() => config] }),
    HttpModule,
    GelModule.register({ database: config.database }),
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
