import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient } from '../clients';
import { AuditLogService } from './audit-log.service';

@Module({
  imports: [GelModule.register(gelClient)],
  providers: [AuditLogService],
  exports: [AuditLogService],
})
export class AuditLogModule {}
