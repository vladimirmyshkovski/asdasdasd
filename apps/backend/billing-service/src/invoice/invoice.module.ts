import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { InvoiceController } from './invoice.controller';
import { InvoiceService } from './invoice.service';
import { InvoiceDatabaseProvider } from './providers/db.provider';
import { NowPaymentsModule } from '../nowpayments/nowpayments.module';
import { IdempotencyModule } from '../idempotency/idempotency.module';
import { WalletModule } from '../wallet/wallet.module';
import { LedgerModule } from '../ledger/ledger.module';

@Module({
  imports: [
    GelModule,
    NowPaymentsModule,
    IdempotencyModule,
    WalletModule,
    LedgerModule,
  ],
  controllers: [InvoiceController],
  providers: [InvoiceService, InvoiceDatabaseProvider],
  exports: [InvoiceService, InvoiceDatabaseProvider],
})
export class InvoiceModule {}
