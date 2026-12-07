import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient } from '../clients';
import { LedgerController } from './ledger.controller';
import { LedgerService } from './ledger.service';
import { LedgerDatabaseProvider } from './providers/db.provider';

@Module({
  imports: [GelModule.register(gelClient)],
  controllers: [LedgerController],
  providers: [LedgerService, LedgerDatabaseProvider],
  exports: [LedgerService, LedgerDatabaseProvider],
})
export class LedgerModule {}
