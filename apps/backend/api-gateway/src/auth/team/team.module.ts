import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { AccountService } from '../account/account.service';
import { ApikeyGrpcService } from '../apikey/apikey.client';
import { OrganizationModule } from '../organization/organization.module';
import {
  APIKEY_SERVICE_CLIENT_OPTIONS,
  AUTH_SERVICE_CLIENT_OPTIONS,
  ORGANIZATION_SERVICE_CLIENT_OPTIONS,
  TEAM_SERVICE_CLIENT_OPTIONS,
} from '../../common/options';
import { TeamResolver } from './team.resolver';
import { TeamService } from './team.service';
import { TeamController } from './team.controller';

@Module({
  imports: [
    ClientsModule.register([
      APIKEY_SERVICE_CLIENT_OPTIONS,
      AUTH_SERVICE_CLIENT_OPTIONS,
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
      TEAM_SERVICE_CLIENT_OPTIONS,
    ]),
    OrganizationModule,
  ],
  controllers: [TeamController],
  providers: [
    TeamResolver,
    TeamService,
    AccountService,
    JwtService,
    ApikeyGrpcService,
  ],
  exports: [TeamResolver, TeamService],
})
export class TeamModule {}
