import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { AccountService } from '../account/account.service';
import { ApikeyGrpcService } from '../apikey/apikey.client';
import { PermissionGuard } from '../guards/permission.guard';
import {
  APIKEY_SERVICE_CLIENT_OPTIONS,
  AUTH_SERVICE_CLIENT_OPTIONS,
  CUSTOM_ROLE_SERVICE_CLIENT_OPTIONS,
  ORGANIZATION_SERVICE_CLIENT_OPTIONS,
} from '../../common/options';
import { CustomRoleResolver } from './customrole.resolver';
import { CustomRoleService } from './customrole.service';
import { CustomRoleController } from './customrole.controller';

@Module({
  imports: [
    ClientsModule.register([
      APIKEY_SERVICE_CLIENT_OPTIONS,
      AUTH_SERVICE_CLIENT_OPTIONS,
      CUSTOM_ROLE_SERVICE_CLIENT_OPTIONS,
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
    ]),
  ],
  controllers: [CustomRoleController],
  providers: [
    CustomRoleResolver,
    CustomRoleService,
    AccountService,
    JwtService,
    ApikeyGrpcService,
    PermissionGuard,
  ],
  exports: [CustomRoleResolver, CustomRoleService],
})
export class CustomRoleModule {}
