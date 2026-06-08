import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { AccountService } from '../../account/account.service';
import {
  AUTH_SERVICE_CLIENT_OPTIONS,
  TEAM_SERVICE_CLIENT_OPTIONS,
} from '../../common/options';
import { TeamResolver } from './team.resolver';
import { TeamService } from './team.service';

@Module({
  imports: [
    ClientsModule.register([
      AUTH_SERVICE_CLIENT_OPTIONS,
      TEAM_SERVICE_CLIENT_OPTIONS,
    ]),
  ],
  providers: [TeamResolver, TeamService, AccountService, JwtService],
  exports: [TeamResolver, TeamService],
})
export class TeamModule {}
