import { Module } from '@nestjs/common';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { PlanService } from './plan.service';

@Module({
  imports: [EdgeDBModule],
  providers: [PlanService],
  exports: [PlanService],
})
export class PlanModule {}
