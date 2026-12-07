import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { config } from './common/configs/config';
import { WalletModule } from './wallet/wallet.module';
import { LedgerModule } from './ledger/ledger.module';
import { PlanModule } from './plan/plan.module';
import { InvoiceModule } from './invoice/invoice.module';
import { NowPaymentsModule } from './nowpayments/nowpayments.module';
import { AuditLogModule } from './audit-log';

@Module({
  providers: [],
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [() => config] }),
    HttpModule,
    // Each per-domain module registers GelModule with the shared client.
    // 4 per-domain gRPC services — each implements its own controller from generated proto
    WalletModule,
    LedgerModule,
    PlanModule,
    InvoiceModule,
    NowPaymentsModule,
    AuditLogModule,
  ],
  exports: [],
})
export class AppModule {}
