import { Module } from '@nestjs/common';
import { PaymentEvmInvoiceModule } from './invoice';
import { PaymentPlanModule } from './plan';

@Module({
  imports: [PaymentEvmInvoiceModule, PaymentPlanModule],
})
export class PaymentModule {}
