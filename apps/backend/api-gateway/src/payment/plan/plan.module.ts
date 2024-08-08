import { Module, forwardRef } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentPlanService } from './plan.service';
import { PaymentPlanResolver } from './plan.resolver';
import { PaymentEvmBillModule } from '../bill';
import { ClientsModule } from '@nestjs/microservices';
import { PAYMENT_PLAN_SERVICE_CLIENT_OPTIONS } from '../../common';
import { AuthModule } from '../../auth';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => PaymentEvmBillModule),
    ClientsModule.register([PAYMENT_PLAN_SERVICE_CLIENT_OPTIONS]),
  ],
  providers: [ConfigService, PaymentPlanService, PaymentPlanResolver],
  exports: [PaymentPlanService],
})
export class PaymentPlanModule {}
