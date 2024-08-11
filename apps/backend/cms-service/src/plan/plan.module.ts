import { Module } from '@nestjs/common';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { PlanService } from './plan.service';
import { PlanController } from './plan.controller';
import { PlanDatabaseProvider } from './providers/db.provider';
import { PlanConsumer } from './plan.consumer';
import { BullModule } from '@nestjs/bull';
import { edgedbClient as client } from '../common';

@Module({
  imports: [
    EdgeDBModule.register(client),
    BullModule.registerQueue({
      name: 'cms:plan',
    }),
  ],
  controllers: [PlanController],
  providers: [PlanService, PlanDatabaseProvider, PlanConsumer],
  exports: [PlanService, PlanDatabaseProvider],
})
export class PlanModule {}
