import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { AuthModule } from '../../auth';
import { PAYMENT_AMOUNT_SERVICE_CLIENT_OPTIONS } from '../../common';
import { PaymentAmountService } from './amount.service';
import { PaymentAmountResolver } from './amount.resolver';
// import { PaymentAmountController } from './amount.controller';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([PAYMENT_AMOUNT_SERVICE_CLIENT_OPTIONS]),
  ],
  // controllers: [PaymentAmountController],
  providers: [PaymentAmountService, PaymentAmountResolver],
  exports: [PaymentAmountService, PaymentAmountResolver],
})
export class PaymentAmountModule {}
