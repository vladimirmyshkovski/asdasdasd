import { Module, forwardRef } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentEvmBillService } from './bill.service';
import { PaymentEvmBillResolver } from './bill.resolver';
import { PaymentPlanModule } from '../plan';
import { ClientsModule } from '@nestjs/microservices';
import { PAYMENT_EVM_BILL_SERVICE_CLIENT_OPTIONS } from '../../common';
import { AuthModule } from '../../auth';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => PaymentPlanModule),
    ClientsModule.register([PAYMENT_EVM_BILL_SERVICE_CLIENT_OPTIONS]),
  ],
  providers: [ConfigService, PaymentEvmBillService, PaymentEvmBillResolver],
  exports: [PaymentEvmBillService],
})
export class PaymentEvmBillModule {}
