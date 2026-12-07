import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient } from '../clients';
import { IdempotencyService } from './idempotency.service';
import { IdempotencyDatabaseProvider } from './providers/db.provider';

/**
 * IdempotencyModule — provides IdempotencyService for caching gRPC
 * responses across retries. Used by WalletService and InvoiceService
 * for all financial operations (T1-4 audit fix).
 */
@Module({
  imports: [GelModule.register(gelClient)],
  providers: [IdempotencyService, IdempotencyDatabaseProvider],
  exports: [IdempotencyService],
})
export class IdempotencyModule {}
