import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { AccountService } from '../account/account.service';
import { ApikeyGrpcService } from '../apikey/apikey.client';
import { OrganizationModule } from '../organization/organization.module';
import {
  APIKEY_SERVICE_CLIENT_OPTIONS,
  AUTH_SERVICE_CLIENT_OPTIONS,
  MEMBER_SERVICE_CLIENT_OPTIONS,
  ORGANIZATION_SERVICE_CLIENT_OPTIONS,
} from '../../common/options';
import { MemberResolver } from './member.resolver';
import { MemberService } from './member.service';
import { MemberController } from './member.controller';

@Module({
  imports: [
    ClientsModule.register([
      APIKEY_SERVICE_CLIENT_OPTIONS,
      AUTH_SERVICE_CLIENT_OPTIONS,
      MEMBER_SERVICE_CLIENT_OPTIONS,
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
    ]),
    OrganizationModule,
  ],
  controllers: [MemberController],
  providers: [
    MemberResolver,
    MemberService,
    AccountService,
    JwtService,
    ApikeyGrpcService,
  ],
  exports: [MemberResolver, MemberService],
})
export class MemberModule {}
