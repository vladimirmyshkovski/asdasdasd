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
  INVITATION_SERVICE_CLIENT_OPTIONS,
  ORGANIZATION_SERVICE_CLIENT_OPTIONS,
} from '../../common/options';
import { InvitationResolver } from './invitation.resolver';
import { InvitationService } from './invitation.service';
import { InvitationController } from './invitation.controller';

@Module({
  imports: [
    ClientsModule.register([
      APIKEY_SERVICE_CLIENT_OPTIONS,
      AUTH_SERVICE_CLIENT_OPTIONS,
      INVITATION_SERVICE_CLIENT_OPTIONS,
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
    ]),
    OrganizationModule,
  ],
  controllers: [InvitationController],
  providers: [
    InvitationResolver,
    InvitationService,
    AccountService,
    JwtService,
    ApikeyGrpcService,
    PermissionGuard,
  ],
  exports: [InvitationResolver, InvitationService],
})
export class InvitationModule {}
