import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { APIKEY_SERVICE_CLIENT_OPTIONS } from '../../common/options';
import { ApiKeyGuard } from '../guards/apikey.guard';
import { ApikeyGrpcService } from './apikey.client';
import { ApikeyRestController } from './apikey.rest.controller';
import { ApikeyResolver } from './apikey.resolver';
import { ApikeyService } from './apikey.service';

@Module({
  imports: [ClientsModule.register([APIKEY_SERVICE_CLIENT_OPTIONS])],
  controllers: [ApikeyRestController],
  providers: [ApikeyService, ApikeyGrpcService, ApiKeyGuard, ApikeyResolver],
  exports: [ApikeyService, ApikeyGrpcService],
})
export class ApikeyModule {}
