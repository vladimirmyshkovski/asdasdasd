import { Module, forwardRef } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentEvmInvoiceService } from './invoice.service';
import { PaymentEvmInvoiceResolver } from './invoice.resolver';
import { PaymentPlanModule } from '../plan';
import { ClientsModule } from '@nestjs/microservices';
import { PAYMENT_EVM_INVOICE_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { AuthModule } from '../../auth';
import { PaymentAmountModule } from '../amount';
import { PaymentCurrencyModule } from '../currency';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => PaymentPlanModule),
    ClientsModule.register([PAYMENT_EVM_INVOICE_SERVICE_CLIENT_OPTIONS]),
    PaymentAmountModule,
    PaymentCurrencyModule,
  ],
  providers: [
    ConfigService,
    PaymentEvmInvoiceService,
    PaymentEvmInvoiceResolver,
  ],
  exports: [PaymentEvmInvoiceService],
})
export class PaymentEvmInvoiceModule {}
