import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { APIKEY_SERVICE_CLIENT_OPTIONS } from '../../common/options';
import { AccountModule } from '../account/account.module';
import { OrganizationModule } from '../organization/organization.module';
import { ApiKeyGuard } from '../guards/apikey.guard';
import { ApikeyGrpcService } from './apikey.client';
import { ApikeyRestController } from './apikey.rest.controller';
import { ApikeyResolver } from './apikey.resolver';
import { ApikeyService } from './apikey.service';

@Module({
  imports: [
    ClientsModule.register([APIKEY_SERVICE_CLIENT_OPTIONS]),
    AccountModule,
    OrganizationModule,
  ],
  controllers: [ApikeyRestController],
  providers: [
    ApikeyService,
    ApikeyGrpcService,
    ApiKeyGuard,
    ApikeyResolver,
    JwtService,
  ],
  exports: [ApikeyService, ApikeyGrpcService],
})
export class ApikeyModule {}
