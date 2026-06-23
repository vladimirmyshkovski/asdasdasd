import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { AUTH_SERVICE_CLIENT_OPTIONS } from '../common/options';
import { JwtService } from '@nestjs/jwt';
import { AccountModule } from './account/account.module';
import { OrganizationModule } from './organization/organization.module';
import { TeamModule } from './team/team.module';
import { MemberModule } from './member/member.module';
import { CustomRoleModule } from './customrole/customrole.module';
import { InvitationModule } from './invitation/invitation.module';
import { ApikeyModule } from './apikey/apikey.module';

@Module({
  imports: [
    ClientsModule.register([AUTH_SERVICE_CLIENT_OPTIONS]),
    AccountModule,
    OrganizationModule,
    TeamModule,
    MemberModule,
    CustomRoleModule,
    InvitationModule,
    ApikeyModule,
  ],
  providers: [JwtService],
  exports: [
    JwtService,
    AccountModule,
    OrganizationModule,
    TeamModule,
    MemberModule,
    CustomRoleModule,
    InvitationModule,
    ApikeyModule,
  ],
})
export class AuthModule {}
