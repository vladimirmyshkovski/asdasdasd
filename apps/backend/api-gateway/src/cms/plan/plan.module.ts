import { Module, forwardRef } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthModule } from '../../auth';
import { CMS_PACKAGE_NAME, PLAN_SERVICE_NAME } from './plan.pb';
import { PlanController } from './plan.controller';
import { PlanService } from './plan.service';
import { PlanResolver } from './plan.resolver';
import { PublicationModule } from '../publication';
import { TelegramChannelModule } from '../../telegram';

@Module({
  imports: [
    forwardRef(() => PublicationModule),
    AuthModule,
    TelegramChannelModule,
    ClientsModule.register([
      {
        name: PLAN_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: CMS_PACKAGE_NAME,
          protoPath: '../../../proto/cms/plan.proto',
          url: 'localhost:4003'
        }
      }
    ])
  ],
  controllers: [PlanController],
  providers: [PlanResolver, PlanService],
  exports: [PlanService]
})
export class PlanModule {}
