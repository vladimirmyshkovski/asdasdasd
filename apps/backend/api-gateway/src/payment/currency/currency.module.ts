import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { AuthModule } from '../../auth';
import { PAYMENT_CURRENCY_SERVICE_CLIENT_OPTIONS } from '../../common';
import { PaymentCurrencyService } from './currency.service';
import { PaymentCurrencyResolver } from './currency.resolver';
import { PaymentCurrencyController } from './currency.controller';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([PAYMENT_CURRENCY_SERVICE_CLIENT_OPTIONS]),
  ],
  controllers: [PaymentCurrencyController],
  providers: [PaymentCurrencyResolver, PaymentCurrencyService],
  exports: [PaymentCurrencyResolver, PaymentCurrencyService],
})
export class PaymentCurrencyModule {}
