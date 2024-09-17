import { Module } from '@nestjs/common';
import { PaymentEvmInvoiceModule } from './invoice';
import { PaymentPlanModule } from './plan';
import { PaymentCurrencyModule } from './currency';
import { PaymentAmountModule } from './amount';

@Module({
  imports: [
    PaymentEvmInvoiceModule,
    PaymentAmountModule,
    PaymentCurrencyModule,
    PaymentPlanModule,
  ],
})
export class PaymentModule {}
