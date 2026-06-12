import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { AccountService } from '../account/account.service';
import {
  AUTH_SERVICE_CLIENT_OPTIONS,
  ORGANIZATION_SERVICE_CLIENT_OPTIONS,
} from '../../common/options';
import { OrganizationResolver } from './organization.resolver';
import { OrganizationService } from './organization.service';
import { OrganizationController } from './organization.controller';

@Module({
  imports: [
    ClientsModule.register([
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
  ],
  exports: [OrganizationResolver, OrganizationService, OrganizationController],
})
export class OrganizationModule {}
