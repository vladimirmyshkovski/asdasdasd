import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient as client } from '../clients';
import { InvitationService } from './invitation.service';
import { InvitationDatabaseProvider } from './db.provider';
import { InvitationController } from './invitation.controller';

@Module({
  imports: [GelModule.register(client)],
  controllers: [InvitationController],
  providers: [InvitationService, InvitationDatabaseProvider],
  exports: [InvitationService],
})
export class InvitationModule {}
