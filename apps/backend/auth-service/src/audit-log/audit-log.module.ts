import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient as client } from '../clients';
import { AuditLogService } from './audit-log.service';

@Module({
  imports: [GelModule.register(client)],
  providers: [AuditLogService],
  exports: [AuditLogService],
})
export class AuditLogModule {}
