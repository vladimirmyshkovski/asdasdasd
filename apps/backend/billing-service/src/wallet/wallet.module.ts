import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient } from '../clients';
import { WalletController } from './wallet.controller';
import { WalletService } from './wallet.service';
import { WalletDatabaseProvider } from './providers/db.provider';
import { LedgerModule } from '../ledger/ledger.module';
import { IdempotencyModule } from '../idempotency/idempotency.module';
import { AuditLogModule } from '../audit-log';

@Module({
  imports: [
    GelModule.register(gelClient),
    LedgerModule,
    IdempotencyModule,
    AuditLogModule,
  ],
  controllers: [WalletController],
  providers: [WalletService, WalletDatabaseProvider],
  exports: [WalletService, WalletDatabaseProvider],
})
export class WalletModule {}
