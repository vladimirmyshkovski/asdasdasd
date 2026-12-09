import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { AccountService } from '../account/account.service';
import { ApikeyGrpcService } from '../apikey/apikey.client';
import { OrganizationModule } from '../organization/organization.module';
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
    OrganizationModule,
  ],
  controllers: [CustomRoleController],
  providers: [
    CustomRoleResolver,
    CustomRoleService,
    AccountService,
    JwtService,
    ApikeyGrpcService,
    // PermissionGuard must be in THIS module's providers even though
    // it's @Global() — NestJS needs the module to "own" the instance
    // before another module's controller can inject it via @UseGuards.
    // Reason: registered the hard way after seeing "Nest can't resolve
    // dependencies of the PermissionGuard" errors when consumers used
    // @UseGuards(PermissionGuard) without listing it in providers.
    PermissionGuard,
  ],
  exports: [CustomRoleResolver, CustomRoleService],
})
export class CustomRoleModule {}
