import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient as client } from '../clients';
import { TeamService } from './team.service';
import { TeamDatabaseProvider } from './db.provider';

@Module({
  imports: [GelModule.register(client)],
  providers: [TeamService, TeamDatabaseProvider],
  exports: [TeamService],
})
export class TeamModule {}
