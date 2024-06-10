import { Module } from '@nestjs/common';
import { PlanController } from './plan.controller';
import { PlanService } from './plan.service';
import { AuthModule } from '../../auth';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { CMS_PACKAGE_NAME, PLAN_SERVICE_NAME } from './plan.pb';
import { PlanResolver } from './plan.resolver';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [
    AuthModule,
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
  providers: [JwtService, PlanService, PlanResolver],
  exports: [PlanService]
})
export class PlanModule {}
