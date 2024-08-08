import { Module } from '@nestjs/common';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { PlanService } from './plan.service';
import { edgedbClient as client } from './clients';
import { PlanController } from './plan.controller';
import { PlanDatabaseProvider } from './providers/db.provider';
import { PlanConsumer } from './plan.consumer';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bull';

@Module({
  imports: [
    EdgeDBModule.register(client),
    ScheduleModule.forRoot(),
    BullModule.registerQueue({
      name: 'cms:plan',
    }),
  ],
  controllers: [PlanController],
  providers: [PlanService, PlanDatabaseProvider, PlanConsumer],
  exports: [PlanService, PlanDatabaseProvider],
})
export class PlanModule {}
