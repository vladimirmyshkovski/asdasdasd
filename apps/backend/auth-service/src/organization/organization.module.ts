import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient as client } from '../clients';
import { AuditLogModule } from '../audit-log';
import { OrganizationController } from './organization.controller';
import { OrganizationService } from './organization.service';
import { OrganizationDatabaseProvider } from './db.provider';

@Module({
  imports: [GelModule.register(client), AuditLogModule],
  controllers: [OrganizationController],
  providers: [OrganizationService, OrganizationDatabaseProvider],
  exports: [OrganizationService],
})
export class OrganizationModule {}
