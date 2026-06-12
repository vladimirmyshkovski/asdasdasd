import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { PlanService } from './plan.service';
import { PlanController } from './plan.controller';
import { PlanDatabaseProvider } from './providers/db.provider';
import { PlanConsumer } from './plan.consumer';
import { BullModule } from '@nestjs/bull';
import { gelClient as client } from '../common';

@Module({
  imports: [
    GelModule.register(client),
    BullModule.registerQueue({
      name: 'cms:plan',
    }),
  ],
  controllers: [PlanController],
  providers: [PlanService, PlanDatabaseProvider, PlanConsumer],
  exports: [PlanService, PlanDatabaseProvider],
})
export class PlanModule {}
