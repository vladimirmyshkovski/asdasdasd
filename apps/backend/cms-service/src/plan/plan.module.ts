import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { PlanService } from './plan.service';
import { PlanController } from './plan.controller';
import { PlanDatabaseProvider } from './providers/db.provider';
import { AuditLogModule } from '../audit-log';
import { gelClient as client } from '../common';

@Module({
  imports: [GelModule.register(client), AuditLogModule],
  controllers: [PlanController],
  providers: [PlanService, PlanDatabaseProvider],
  exports: [PlanService, PlanDatabaseProvider],
})
export class PlanModule {}
