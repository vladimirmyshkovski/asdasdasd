import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient } from '../clients';
import { PlanController } from './plan.controller';
import { PlanService } from './plan.service';
import { PlanDatabaseProvider } from './providers/db.provider';
import { WalletModule } from '../wallet/wallet.module';

@Module({
  imports: [GelModule.register(gelClient), WalletModule],
  controllers: [PlanController],
  providers: [PlanService, PlanDatabaseProvider],
  exports: [PlanService, PlanDatabaseProvider],
})
export class PlanModule {}
