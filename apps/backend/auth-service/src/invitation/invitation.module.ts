import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient as client } from '../clients';
import { AuditLogModule } from '../audit-log';
import { InvitationService } from './invitation.service';
import { InvitationDatabaseProvider } from './db.provider';
import { InvitationController } from './invitation.controller';

@Module({
  imports: [GelModule.register(client), AuditLogModule],
  controllers: [InvitationController],
  providers: [InvitationService, InvitationDatabaseProvider],
  exports: [InvitationService],
})
export class InvitationModule {}
