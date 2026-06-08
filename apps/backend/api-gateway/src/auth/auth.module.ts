import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { AccountService } from '../account/account.service';
import { AUTH_SERVICE_CLIENT_OPTIONS } from '../common/options';
import { JwtService } from '@nestjs/jwt';
import { OrganizationModule } from './organization/organization.module';
import { TeamModule } from './team/team.module';
import { MemberModule } from './member/member.module';
import { CustomRoleModule } from './customrole/customrole.module';
import { InvitationModule } from './invitation/invitation.module';

@Module({
  imports: [
    ClientsModule.register([AUTH_SERVICE_CLIENT_OPTIONS]),
    OrganizationModule,
    TeamModule,
    MemberModule,
    CustomRoleModule,
    InvitationModule,
  ],
  providers: [AccountService, JwtService],
  exports: [
    AccountService,
    JwtService,
    OrganizationModule,
    TeamModule,
    MemberModule,
    CustomRoleModule,
    InvitationModule,
  ],
})
export class AuthModule {}
