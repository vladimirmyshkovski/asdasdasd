import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient } from '../clients';
import { InvoiceController } from './invoice.controller';
import { InvoiceService } from './invoice.service';
import { InvoiceDatabaseProvider } from './providers/db.provider';
import { NowPaymentsModule } from '../nowpayments/nowpayments.module';
import { IdempotencyModule } from '../idempotency/idempotency.module';
import { WalletModule } from '../wallet/wallet.module';
import { LedgerModule } from '../ledger/ledger.module';
import { AuditLogModule } from '../audit-log';
import { InternalWebhookGuard } from './guards/internal-webhook.guard';

@Module({
  imports: [
    GelModule.register(gelClient),
    NowPaymentsModule,
    IdempotencyModule,
    WalletModule,
    LedgerModule,
    AuditLogModule,
  ],
  controllers: [InvoiceController],
  providers: [InvoiceService, InvoiceDatabaseProvider, InternalWebhookGuard],
  exports: [InvoiceService, InvoiceDatabaseProvider],
})
export class InvoiceModule {}
