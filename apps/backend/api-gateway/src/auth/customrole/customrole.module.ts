import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { AccountService } from '../account/account.service';
import {
  AUTH_SERVICE_CLIENT_OPTIONS,
  CUSTOM_ROLE_SERVICE_CLIENT_OPTIONS,
} from '../../common/options';
import { CustomRoleResolver } from './customrole.resolver';
import { CustomRoleService } from './customrole.service';
import { CustomRoleController } from './customrole.controller';

@Module({
  imports: [
    ClientsModule.register([
      AUTH_SERVICE_CLIENT_OPTIONS,
      CUSTOM_ROLE_SERVICE_CLIENT_OPTIONS,
    ]),
  ],
  controllers: [CustomRoleController],
  providers: [
    CustomRoleResolver,
    CustomRoleService,
    AccountService,
    JwtService,
  ],
  exports: [CustomRoleResolver, CustomRoleService, CustomRoleController],
})
export class CustomRoleModule {}
