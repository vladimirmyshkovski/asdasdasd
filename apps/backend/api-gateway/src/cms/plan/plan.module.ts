import { Module, forwardRef } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { AuthModule } from '@auth';
import { TelegramChannelModule } from '../../telegram';
import { PLAN_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { ORGANIZATION_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { PublicationModule } from '../publication';
import { PlanController } from './plan.controller';
import { PlanService } from './plan.service';
import { PlanResolver } from './plan.resolver';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => PublicationModule),
    forwardRef(() => TelegramChannelModule),
    ClientsModule.register([
      PLAN_SERVICE_CLIENT_OPTIONS,
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
    ]),
  ],
  controllers: [PlanController],
  providers: [PlanResolver, PlanService],
  exports: [PlanResolver, PlanService],
})
export class PlanModule {}
