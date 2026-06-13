import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { PAYMENT_CURRENCY_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { AuthModule } from '../../auth';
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
  exports: [PaymentCurrencyService],
})
export class PaymentCurrencyModule {}
