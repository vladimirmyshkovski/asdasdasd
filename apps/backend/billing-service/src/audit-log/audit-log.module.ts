import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { config } from '../common/configs/config';
import { AuditLogService } from './audit-log.service';

@Module({
  imports: [GelModule.register({ database: config.database })],
  providers: [AuditLogService],
  exports: [AuditLogService],
})
export class AuditLogModule {}
