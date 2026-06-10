import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { WalletController } from './wallet.controller';
import { WalletService } from './wallet.service';
import { WalletDatabaseProvider } from './providers/db.provider';
import { LedgerModule } from '../ledger/ledger.module';

@Module({
  imports: [GelModule, LedgerModule],
  controllers: [WalletController],
  providers: [WalletService, WalletDatabaseProvider],
  exports: [WalletService, WalletDatabaseProvider],
})
export class WalletModule {}
