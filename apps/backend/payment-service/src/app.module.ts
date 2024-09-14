import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { PaymentInvoiceModule } from './invoice';
import { PaymentPlanModule } from './plan';
import { PaymentGatewayModule } from './gateway';
import { config } from './common';
import { PaymentOperationModule } from './operation';
import { PaymentCurrencyModule } from './currency';
import { PaymentAmountModule } from './amount';

@Module({
  providers: [],
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    BullModule.forRoot({
      redis: {
        host: 'localhost',
        port: 6379,
      },
    }),
    PaymentInvoiceModule,
    PaymentGatewayModule,
    PaymentOperationModule,
    PaymentPlanModule,
    PaymentCurrencyModule,
    PaymentAmountModule,
  ],
  exports: [],
})
export class AppModule {}
