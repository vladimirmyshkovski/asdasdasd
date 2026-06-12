import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { AccountService } from '../account/account.service';
import {
  AUTH_SERVICE_CLIENT_OPTIONS,
  MEMBER_SERVICE_CLIENT_OPTIONS,
} from '../../common/options';
import { MemberResolver } from './member.resolver';
import { MemberService } from './member.service';
import { MemberController } from './member.controller';

@Module({
  imports: [
    ClientsModule.register([
      AUTH_SERVICE_CLIENT_OPTIONS,
      MEMBER_SERVICE_CLIENT_OPTIONS,
    ]),
  ],
  controllers: [MemberController],
  providers: [MemberResolver, MemberService, AccountService, JwtService],
  exports: [MemberResolver, MemberService, MemberController],
})
export class MemberModule {}
