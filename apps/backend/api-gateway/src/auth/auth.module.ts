import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import {
  APIKEY_SERVICE_CLIENT_OPTIONS,
  AUTH_SERVICE_CLIENT_OPTIONS,
} from '../common/options';
import { JwtService } from '@nestjs/jwt';
import { AccountModule } from './account/account.module';
import { OrganizationModule } from './organization/organization.module';
import { TeamModule } from './team/team.module';
import { MemberModule } from './member/member.module';
import { CustomRoleModule } from './customrole/customrole.module';
import { InvitationModule } from './invitation/invitation.module';
import { ApikeyGrpcService } from './apikey/apikey.client';
import { ApikeyRestController } from './apikey/apikey.rest.controller';
import { ApiKeyGuard } from './guards/apikey.guard';

@Module({
  imports: [
    ClientsModule.register([
      AUTH_SERVICE_CLIENT_OPTIONS,
      APIKEY_SERVICE_CLIENT_OPTIONS,
    ]),
    AccountModule,
    OrganizationModule,
    TeamModule,
    MemberModule,
    CustomRoleModule,
    InvitationModule,
  ],
  providers: [JwtService, ApikeyGrpcService, ApiKeyGuard],
  controllers: [ApikeyRestController],
  exports: [
    JwtService,
    ApikeyGrpcService,
    ApiKeyGuard,
    AccountModule,
    OrganizationModule,
    TeamModule,
    MemberModule,
    CustomRoleModule,
    InvitationModule,
  ],
})
export class AuthModule {}
