import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { InvoiceController } from './invoice.controller';
import { InvoiceService } from './invoice.service';
import { InvoiceDatabaseProvider } from './providers/db.provider';
import { NowPaymentsModule } from '../nowpayments/nowpayments.module';
import { IdempotencyModule } from '../idempotency/idempotency.module';

@Module({
  imports: [GelModule, NowPaymentsModule, IdempotencyModule],
  controllers: [InvoiceController],
  providers: [InvoiceService, InvoiceDatabaseProvider],
  exports: [InvoiceService, InvoiceDatabaseProvider],
})
export class InvoiceModule {}
