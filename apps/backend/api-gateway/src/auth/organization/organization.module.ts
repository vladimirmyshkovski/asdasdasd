import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { AccountService } from '../account/account.service';
import { ApikeyGrpcService } from '../apikey/apikey.client';
import {
  APIKEY_SERVICE_CLIENT_OPTIONS,
  AUTH_SERVICE_CLIENT_OPTIONS,
  ORGANIZATION_SERVICE_CLIENT_OPTIONS,
} from '../../common/options';
import { OrganizationResolver } from './organization.resolver';
import { OrganizationService } from './organization.service';
import { OrganizationController } from './organization.controller';

@Module({
  imports: [
    ClientsModule.register([
      APIKEY_SERVICE_CLIENT_OPTIONS,
      AUTH_SERVICE_CLIENT_OPTIONS,
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
    ]),
  ],
  controllers: [OrganizationController],
  providers: [
    OrganizationResolver,
    OrganizationService,
    AccountService,
    JwtService,
    ApikeyGrpcService,
  ],
  exports: [OrganizationResolver, OrganizationService],
})
export class OrganizationModule {}
