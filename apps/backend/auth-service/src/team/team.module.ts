import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient as client } from '../clients';
import { TeamService } from './team.service';
import { TeamDatabaseProvider } from './db.provider';
import { TeamController } from './team.controller';

@Module({
  imports: [GelModule.register(client)],
  controllers: [TeamController],
  providers: [TeamService, TeamDatabaseProvider],
  exports: [TeamService],
})
export class TeamModule {}
