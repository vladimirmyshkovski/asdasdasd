import { Module } from '@nestjs/common';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { PlanService } from './plan.service';
import { edgedbClient as client } from './clients';

@Module({
  imports: [EdgeDBModule.register(client)],
  providers: [PlanService],
  exports: [PlanService],
})
export class PlanModule {}
