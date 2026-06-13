import { Module } from '@nestjs/common';
import { PaymentEvmInvoiceModule } from './invoice';
import { PaymentPlanModule } from './plan';
import { PaymentCurrencyModule } from './currency';
import { PaymentAmountModule } from './amount';
import { PaymentOperationModule } from './operation';

@Module({
  imports: [
    PaymentEvmInvoiceModule,
    PaymentAmountModule,
    PaymentOperationModule,
    PaymentCurrencyModule,
    PaymentPlanModule,
  ],
})
export class PaymentModule {}
