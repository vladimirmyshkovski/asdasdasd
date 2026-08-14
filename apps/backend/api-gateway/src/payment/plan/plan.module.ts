import { Module, forwardRef } from '@nestjs/common';
import { PaymentPlanService } from './plan.service';
import { PaymentPlanResolver } from './plan.resolver';
import { PaymentEvmInvoiceModule } from '../invoice';
import { ClientsModule } from '@nestjs/microservices';
import { PAYMENT_PLAN_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { AuthModule } from '@auth';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => PaymentEvmInvoiceModule),
    ClientsModule.register([PAYMENT_PLAN_SERVICE_CLIENT_OPTIONS]),
  ],
  providers: [PaymentPlanService, PaymentPlanResolver],
  exports: [PaymentPlanService],
})
export class PaymentPlanModule {}
