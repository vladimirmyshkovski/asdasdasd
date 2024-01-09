import { Module } from '@nestjs/common';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { PlanService } from './plan.service';
import { edgedbClient as client } from './clients';
import { PlanController } from './plan.controller';
import { PlanDatabaseProvider } from './providers/db.provider';

@Module({
  imports: [EdgeDBModule.register(client)],
  controllers: [PlanController],
  providers: [PlanService, PlanDatabaseProvider],
  exports: [PlanService, PlanDatabaseProvider],
})
export class PlanModule {}
