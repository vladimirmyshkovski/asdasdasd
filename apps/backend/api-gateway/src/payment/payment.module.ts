import { Module } from '@nestjs/common';
import { PaymentEvmBillModule } from './bill';
import { PaymentPlanModule } from './plan';

@Module({
  imports: [PaymentEvmBillModule, PaymentPlanModule],
})
export class PaymentModule {}
